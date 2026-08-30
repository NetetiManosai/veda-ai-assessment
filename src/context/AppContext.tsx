'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Question, Answer, UnmatchedContent, GradingSummary, ProcessingStep, UploadedFile } from '@/types';

interface AppState {
  questionPaper: UploadedFile | null;
  answerSheet: UploadedFile | null;
  questionPaperImages: string[];
  answerSheetImages: string[];
  processingStep: ProcessingStep;
  processingMessage: string;
  questions: Question[];
  answers: Answer[];
  unmatchedContent: UnmatchedContent[];
  summary: GradingSummary | null;
  selectedQuestionId: string | null;
  error: string | null;
}

type AppAction =
  | { type: 'SET_QUESTION_PAPER'; payload: UploadedFile }
  | { type: 'SET_ANSWER_SHEET'; payload: UploadedFile }
  | { type: 'REMOVE_QUESTION_PAPER' }
  | { type: 'REMOVE_ANSWER_SHEET' }
  | { type: 'SET_QUESTION_PAPER_IMAGES'; payload: string[] }
  | { type: 'SET_ANSWER_SHEET_IMAGES'; payload: string[] }
  | { type: 'SET_PROCESSING_STEP'; payload: { step: ProcessingStep; message?: string } }
  | { type: 'SET_QUESTIONS'; payload: Question[] }
  | { type: 'SET_RESULTS'; payload: { answers: Answer[]; unmatchedContent: UnmatchedContent[]; summary: GradingSummary } }
  | { type: 'SELECT_QUESTION'; payload: string | null }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'RESET' };

const initialState: AppState = {
  questionPaper: null,
  answerSheet: null,
  questionPaperImages: [],
  answerSheetImages: [],
  processingStep: 'idle',
  processingMessage: '',
  questions: [],
  answers: [],
  unmatchedContent: [],
  summary: null,
  selectedQuestionId: null,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_QUESTION_PAPER':
      return { ...state, questionPaper: action.payload, error: null };
    case 'SET_ANSWER_SHEET':
      return { ...state, answerSheet: action.payload, error: null };
    case 'REMOVE_QUESTION_PAPER':
      return { ...state, questionPaper: null, questionPaperImages: [] };
    case 'REMOVE_ANSWER_SHEET':
      return { ...state, answerSheet: null, answerSheetImages: [] };
    case 'SET_QUESTION_PAPER_IMAGES':
      return { ...state, questionPaperImages: action.payload };
    case 'SET_ANSWER_SHEET_IMAGES':
      return { ...state, answerSheetImages: action.payload };
    case 'SET_PROCESSING_STEP':
      return { ...state, processingStep: action.payload.step, processingMessage: action.payload.message || '', error: null };
    case 'SET_QUESTIONS':
      return { ...state, questions: action.payload };
    case 'SET_RESULTS':
      return {
        ...state,
        answers: action.payload.answers,
        unmatchedContent: action.payload.unmatchedContent,
        summary: action.payload.summary,
      };
    case 'SELECT_QUESTION':
      return { ...state, selectedQuestionId: action.payload };
    case 'SET_ERROR':
      return { ...state, processingStep: 'error', error: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
