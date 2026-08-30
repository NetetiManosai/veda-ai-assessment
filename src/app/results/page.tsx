'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import QuestionList from '@/components/results/QuestionList';
import AnswerSheetViewer from '@/components/results/AnswerSheetViewer';
import { useApp } from '@/context/AppContext';

export default function ResultsPage() {
  const { state } = useApp();
  const router = useRouter();
  const [mobileTab, setMobileTab] = useState<'questions' | 'answers'>('questions');

  useEffect(() => {
    if (state.questions.length === 0 && state.processingStep !== 'complete') {
      router.push('/');
    }
  }, [state.questions, state.processingStep, router]);

  if (state.questions.length === 0) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-brand-gray-light">
      <Sidebar />

      <div className="flex-1 flex flex-col h-screen">
        <TopBar
          title="Exams"
          onBack={() => router.push('/')}
        />

        <div className="md:hidden flex border-b border-gray-200 bg-white">
          <button
            onClick={() => setMobileTab('questions')}
            className={`mobile-tab ${mobileTab === 'questions' ? 'active' : ''}`}
          >
            Questions
          </button>
          <button
            onClick={() => setMobileTab('answers')}
            className={`mobile-tab ${mobileTab === 'answers' ? 'active' : ''}`}
          >
            Answer Sheet
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div
            className={`${
              mobileTab === 'questions' ? 'flex' : 'hidden'
            } md:flex flex-col w-full md:w-[420px] lg:w-[460px] bg-white border-r border-gray-100 overflow-hidden`}
          >
            <QuestionList />
          </div>

          <div
            className={`${
              mobileTab === 'answers' ? 'flex' : 'hidden'
            } md:flex flex-col flex-1 overflow-hidden`}
          >
            <AnswerSheetViewer />
          </div>
        </div>

        {state.summary && (
          <div className="bg-white border-t border-gray-100 px-4 md:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-gray-500">Total Score:</span>
                <span className="font-bold text-brand-dark">
                  {state.summary.totalMarks}/{state.summary.maxMarks}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5">
                <span className="text-gray-500">Percentage:</span>
                <span className={`font-bold ${
                  state.summary.percentage >= 70
                    ? 'text-green-600'
                    : state.summary.percentage >= 40
                    ? 'text-yellow-600'
                    : 'text-red-600'
                }`}>
                  {state.summary.percentage}%
                </span>
              </div>
              <div className="hidden md:flex items-center gap-1.5">
                <span className="text-gray-500">Answered:</span>
                <span className="font-bold text-brand-dark">
                  {state.summary.questionsAnswered}/{state.summary.totalQuestions}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
