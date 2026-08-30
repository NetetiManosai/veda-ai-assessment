export interface Question {
  id: string;
  number: string;
  subPart: string | null;
  text: string;
  maxMarks: number;
}

export interface BoundingBox {
  page: number;
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

export interface Answer {
  questionId: string;
  questionNumber: string;
  questionSubPart: string | null;
  answerText: string;
  pageNumbers: number[];
  boundingBoxes: BoundingBox[];
  status: 'answered' | 'unanswered' | 'unmatched';
  marksAwarded: number;
  maxMarks: number;
  isCorrect: boolean | null;
  feedback: string;
}

export interface UnmatchedContent {
  description: string;
  pageNumbers: number[];
  boundingBoxes: BoundingBox[];
}

export interface GradingSummary {
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  questionsAnswered: number;
  totalQuestions: number;
  overallFeedback: string;
}

export interface ProcessingResult {
  questions: Question[];
  answers: Answer[];
  unmatchedContent: UnmatchedContent[];
  summary: GradingSummary;
}

export interface UploadedFile {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  type: 'pdf' | 'image';
}

export type ProcessingStep =
  | 'idle'
  | 'converting'
  | 'extracting-questions'
  | 'mapping-answers'
  | 'complete'
  | 'error';
