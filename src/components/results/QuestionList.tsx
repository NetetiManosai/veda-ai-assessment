'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Bot, ChevronsDownUp, ChevronsUpDown, AlertTriangle, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Answer } from '@/types';

export default function QuestionList() {
  const { state, dispatch } = useApp();
  const router = useRouter();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [allExpanded, setAllExpanded] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(state.questions.map((q) => q.id)));
    }
    setAllExpanded(!allExpanded);
  };

  const handleSelectQuestion = (id: string) => {
    dispatch({ type: 'SELECT_QUESTION', payload: state.selectedQuestionId === id ? null : id });
    if (!expandedIds.has(id)) {
      toggleExpand(id);
    }
  };

  const handleNewAssessment = () => {
    dispatch({ type: 'RESET' });
    router.push('/');
  };

  const getAnswerForQuestion = (questionId: string): Answer | undefined => {
    return state.answers.find((a) => a.questionId === questionId);
  };

  const getScoreClass = (answer: Answer | undefined): string => {
    if (!answer || answer.status === 'unanswered') return 'incorrect';
    if (answer.marksAwarded === answer.maxMarks) return 'correct';
    if (answer.marksAwarded === 0) return 'incorrect';
    return 'partial';
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-brand-dark">
          Extracted Questions{' '}
          <span className="text-gray-400 font-normal">(from question paper)</span>
        </h2>
        <button
          onClick={toggleAll}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-brand-orange transition-colors"
        >
          {allExpanded ? (
            <>
              <ChevronsDownUp size={14} />
              Collapse All
            </>
          ) : (
            <>
              <ChevronsUpDown size={14} />
              Expand All
            </>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {state.questions.map((question) => {
          const answer = getAnswerForQuestion(question.id);
          const isSelected = state.selectedQuestionId === question.id;
          const isExpanded = expandedIds.has(question.id);
          const scoreClass = getScoreClass(answer);
          const displayNumber = question.subPart
            ? `${question.number}${question.subPart}`
            : question.number;

          return (
            <div
              key={question.id}
              className={`border-b border-gray-50 transition-colors ${
                isSelected ? 'bg-orange-50/50 border-l-[3px] border-l-brand-orange' : ''
              }`}
            >
              <button
                onClick={() => handleSelectQuestion(question.id)}
                className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-50/50 transition-colors"
              >
                <div
                  className={`question-badge mt-0.5 ${
                    isSelected
                      ? 'bg-brand-orange text-white'
                      : answer?.status === 'unanswered'
                      ? 'bg-gray-100 text-gray-400'
                      : 'bg-orange-50 text-brand-orange'
                  }`}
                >
                  {displayNumber}
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm leading-relaxed ${
                      isExpanded ? '' : 'line-clamp-2'
                    } ${isSelected ? 'text-brand-dark font-medium' : 'text-gray-700'}`}
                  >
                    {question.text}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
                  {answer && (
                    <span className={`score-badge ${scoreClass}`}>
                      {answer.marksAwarded}/{answer.maxMarks}
                    </span>
                  )}
                  {!answer && (
                    <span className="score-badge incorrect">
                      0/{question.maxMarks}
                    </span>
                  )}
                  {isExpanded ? (
                    <ChevronUp size={14} className="text-gray-400" />
                  ) : (
                    <ChevronDown size={14} className="text-gray-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-3 pl-14 animate-slide-up">
                  {(!answer || answer.status === 'unanswered') && (
                    <div className="mb-2 px-3 py-1.5 bg-red-50 rounded-lg inline-block">
                      <span className="text-xs text-red-600 font-medium">Not Attempted</span>
                    </div>
                  )}

                  {answer?.feedback && (
                    <div className="bg-gray-50 rounded-xl p-3 mt-1">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Bot size={14} className="text-brand-orange" />
                        <span className="text-xs font-semibold text-brand-dark">
                          AI Feedback
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {answer.feedback}
                      </p>
                    </div>
                  )}

                  {answer?.status === 'answered' && answer.answerText && (
                    <div className="mt-2 text-xs text-gray-500">
                      <span className="font-medium text-gray-600">Student&apos;s answer: </span>
                      {answer.answerText}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {state.unmatchedContent && state.unmatchedContent.length > 0 && (
          <div className="border-t-2 border-yellow-100 mt-2">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-yellow-50/50">
              <AlertTriangle size={14} className="text-yellow-600" />
              <span className="text-xs font-semibold text-yellow-700">
                Unmatched Content ({state.unmatchedContent.length})
              </span>
            </div>
            {state.unmatchedContent.map((item, idx) => (
              <div key={`unmatched-${idx}`} className="px-4 py-2.5 border-b border-gray-50">
                <p className="text-xs text-gray-600">{item.description}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Page {item.pageNumbers.join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}

        {state.summary?.overallFeedback && (
          <div className="p-4 border-t border-gray-100">
            <div className="bg-orange-50/50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Bot size={14} className="text-brand-orange" />
                <span className="text-xs font-semibold text-brand-dark">Overall AI Feedback</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {state.summary.overallFeedback}
              </p>
            </div>
          </div>
        )}

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleNewAssessment}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            <RotateCcw size={14} />
            New Assessment
          </button>
        </div>
      </div>
    </div>
  );
}
