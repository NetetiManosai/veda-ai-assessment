'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Answer, BoundingBox } from '@/types';

export default function AnswerSheetViewer() {
  const { state } = useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const containerRef = useRef<HTMLDivElement>(null);
  const totalPages = state.answerSheetImages.length || 1;

  useEffect(() => {
    if (state.selectedQuestionId) {
      const answer = state.answers.find(
        (a) => a.questionId === state.selectedQuestionId
      );
      if (answer && answer.pageNumbers.length > 0) {
        setCurrentPage(answer.pageNumbers[0]);
      }
    }
  }, [state.selectedQuestionId, state.answers]);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 25, 200));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 25, 50));
  }, []);

  const handlePrevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const answersOnCurrentPage = state.answers.filter(
    (a) => a.status === 'answered' && a.pageNumbers.includes(currentPage)
  );

  const getBoxesForPage = (answer: Answer): BoundingBox[] => {
    return answer.boundingBoxes.filter((b) => b.page === currentPage);
  };

  const getBoxColor = (answer: Answer): string => {
    if (answer.marksAwarded === answer.maxMarks) return 'correct';
    if (answer.marksAwarded === 0) return 'incorrect';
    return 'partial';
  };

  const isSelectedAnswer = (answer: Answer): boolean => {
    return state.selectedQuestionId === answer.questionId;
  };

  const currentImage = state.answerSheetImages[currentPage - 1];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-gray-100 flex-shrink-0">
        <h3 className="text-sm font-semibold text-brand-dark">Answer Sheet</h3>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-gray-50 rounded-lg px-1 py-0.5">
            <button
              onClick={handleZoomOut}
              className="p-1 text-gray-500 hover:text-brand-dark transition-colors"
              disabled={zoom <= 50}
            >
              <ZoomOut size={14} />
            </button>
            <span className="text-xs font-medium text-gray-600 min-w-[40px] text-center">
              {zoom}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1 text-gray-500 hover:text-brand-dark transition-colors"
              disabled={zoom >= 200}
            >
              <ZoomIn size={14} />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-500">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={handlePrevPage}
              disabled={currentPage <= 1}
              className="p-1 text-gray-400 hover:text-brand-dark transition-colors disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNextPage}
              disabled={currentPage >= totalPages}
              className="p-1 text-gray-400 hover:text-brand-dark transition-colors disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 flex justify-center"
      >
        {currentImage ? (
          <div
            className="relative inline-block shadow-lg rounded-lg overflow-hidden bg-white"
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentImage}
              alt={`Answer Sheet - Page ${currentPage}`}
              className="block max-w-none"
              style={{ width: '700px' }}
              draggable={false}
            />

            {answersOnCurrentPage.map((answer) => {
              const boxes = getBoxesForPage(answer);
              const colorClass = getBoxColor(answer);
              const selected = isSelectedAnswer(answer);
              const displayNumber = answer.questionSubPart
                ? `${answer.questionNumber}${answer.questionSubPart}`
                : answer.questionNumber;

              return (
                <React.Fragment key={answer.questionId}>
                  {boxes.map((box, idx) => {
                    const xMin = Math.max(0, Math.min(1000, box.xMin));
                    const yMin = Math.max(0, Math.min(1000, box.yMin));
                    const xMax = Math.max(xMin, Math.min(1000, box.xMax));
                    const yMax = Math.max(yMin, Math.min(1000, box.yMax));

                    return (
                      <div
                        key={`${answer.questionId}-box-${idx}`}
                        className={`answer-highlight ${colorClass} ${selected ? 'selected' : ''}`}
                        style={{
                          left: `${(xMin / 1000) * 100}%`,
                          top: `${(yMin / 1000) * 100}%`,
                          width: `${((xMax - xMin) / 1000) * 100}%`,
                          height: `${((yMax - yMin) / 1000) * 100}%`,
                        }}
                      >
                        <div className={`highlight-label ${colorClass}`}>
                          Q{displayNumber}
                        </div>
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No answer sheet loaded
          </div>
        )}
      </div>
    </div>
  );
}
