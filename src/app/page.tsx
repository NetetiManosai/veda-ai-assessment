'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import FileUploadZone from '@/components/upload/FileUploadZone';
import ProcessingOverlay from '@/components/processing/ProcessingOverlay';
import { useApp } from '@/context/AppContext';
import { pdfToImages, imageToBase64, getPdfPageCount, isPdf, formatFileSize } from '@/lib/pdf-utils';

export default function UploadPage() {
  const { state, dispatch } = useApp();
  const router = useRouter();

  const handleQuestionPaperUpload = useCallback(async (file: File) => {
    const fileInfo = {
      file,
      name: file.name,
      size: file.size,
      pageCount: 1,
      type: (isPdf(file) ? 'pdf' : 'image') as 'pdf' | 'image',
    };

    if (isPdf(file)) {
      try {
        const pageCount = await getPdfPageCount(file);
        fileInfo.pageCount = pageCount;
      } catch (err) {
        console.error('Error reading PDF:', err);
      }
    }

    dispatch({ type: 'SET_QUESTION_PAPER', payload: fileInfo });
  }, [dispatch]);

  const handleAnswerSheetUpload = useCallback(async (file: File) => {
    const fileInfo = {
      file,
      name: file.name,
      size: file.size,
      pageCount: 1,
      type: (isPdf(file) ? 'pdf' : 'image') as 'pdf' | 'image',
    };

    if (isPdf(file)) {
      try {
        const pageCount = await getPdfPageCount(file);
        fileInfo.pageCount = pageCount;
      } catch (err) {
        console.error('Error reading PDF:', err);
      }
    }

    dispatch({ type: 'SET_ANSWER_SHEET', payload: fileInfo });
  }, [dispatch]);

  const handleStartMapping = useCallback(async () => {
    if (!state.questionPaper || !state.answerSheet) return;

    try {
      dispatch({ type: 'SET_PROCESSING_STEP', payload: { step: 'converting', message: 'Preparing documents...' } });

      let qpImages: string[] = [];
      let asImages: string[] = [];

      if (isPdf(state.questionPaper.file)) {
        const result = await pdfToImages(state.questionPaper.file);
        qpImages = result.images;
      } else {
        const img = await imageToBase64(state.questionPaper.file);
        qpImages = [img];
      }

      if (isPdf(state.answerSheet.file)) {
        const result = await pdfToImages(state.answerSheet.file);
        asImages = result.images;
      } else {
        const img = await imageToBase64(state.answerSheet.file);
        asImages = [img];
      }

      dispatch({ type: 'SET_QUESTION_PAPER_IMAGES', payload: qpImages });
      dispatch({ type: 'SET_ANSWER_SHEET_IMAGES', payload: asImages });

      dispatch({ type: 'SET_PROCESSING_STEP', payload: { step: 'extracting-questions', message: 'Extracting questions...' } });

      const qpResponse = await fetch('/api/extract-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: qpImages }),
      });

      if (!qpResponse.ok) {
        const err = await qpResponse.json();
        throw new Error(err.error || 'Failed to extract questions');
      }

      const { questions } = await qpResponse.json();
      dispatch({ type: 'SET_QUESTIONS', payload: questions });

      dispatch({ type: 'SET_PROCESSING_STEP', payload: { step: 'mapping-answers', message: 'Mapping answers & grading...' } });

      const asResponse = await fetch('/api/map-answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: asImages, questions }),
      });

      if (!asResponse.ok) {
        const err = await asResponse.json();
        throw new Error(err.error || 'Failed to map answers');
      }

      const results = await asResponse.json();
      dispatch({ type: 'SET_RESULTS', payload: results });
      dispatch({ type: 'SET_PROCESSING_STEP', payload: { step: 'complete' } });

      router.push('/results');
    } catch (error) {
      console.error('Processing error:', error);
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'An error occurred during processing',
      });
    }
  }, [state.questionPaper, state.answerSheet, dispatch, router]);

  const isProcessing = state.processingStep !== 'idle' && state.processingStep !== 'error' && state.processingStep !== 'complete';
  const canStart = state.questionPaper && state.answerSheet && !isProcessing;

  return (
    <div className="flex min-h-screen bg-brand-gray-light">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <TopBar />

        <main className="flex-1 flex items-start justify-center p-4 md:p-8">
          {isProcessing ? (
            <ProcessingOverlay step={state.processingStep} message={state.processingMessage} />
          ) : (
            <div className="w-full max-w-3xl animate-fade-in">
              <div className="text-center mb-6 md:mb-8">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">
                  Upload{' '}
                  <span className="text-gradient-orange">Question Paper & Answer Sheets</span>
                </h1>
                <p className="text-gray-500 text-sm">Upload both files to get started</p>
              </div>

              <div className="flex justify-center mb-6 md:mb-8">
                <div className="relative">
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-3xl md:text-4xl">
                      👩‍🏫
                    </div>
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-brand-orange rounded-full opacity-60" />
                  <div className="absolute top-2 -left-2 w-2 h-2 bg-brand-orange rounded-full opacity-40" />
                  <div className="absolute -bottom-1 right-2 w-2.5 h-2.5 bg-brand-orange rounded-full opacity-50" />
                  <div className="absolute bottom-3 -left-1 w-1.5 h-1.5 bg-brand-orange-light rounded-full opacity-30" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FileUploadZone
                    label="Question Paper"
                    accentColor="orange"
                    file={state.questionPaper}
                    onFileSelect={handleQuestionPaperUpload}
                    onRemove={() => dispatch({ type: 'REMOVE_QUESTION_PAPER' })}
                  />
                  <FileUploadZone
                    label="Answer Sheet"
                    accentColor="orange"
                    file={state.answerSheet}
                    onFileSelect={handleAnswerSheetUpload}
                    onRemove={() => dispatch({ type: 'REMOVE_ANSWER_SHEET' })}
                  />
                </div>

                {state.error && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 animate-fade-in">
                    {state.error}
                  </div>
                )}

                <div className="flex flex-col items-center mt-6">
                  <button
                    onClick={handleStartMapping}
                    disabled={!canStart}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all ${
                      canStart
                        ? 'bg-brand-dark text-white hover:bg-gray-800 shadow-lg shadow-gray-200'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Start Mapping
                    <ArrowRight size={16} />
                  </button>
                  <p className="text-xs text-gray-400 mt-3 text-center">
                    Once both files are uploaded, you&apos;ll be able to map answers with questions
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
