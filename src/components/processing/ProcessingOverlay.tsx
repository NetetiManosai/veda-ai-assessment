'use client';

import React from 'react';
import { ProcessingStep } from '@/types';

interface ProcessingOverlayProps {
  step: ProcessingStep;
  message: string;
}

export default function ProcessingOverlay({ step, message }: ProcessingOverlayProps) {
  const stepMessages: Record<string, string> = {
    converting: 'Preparing documents...',
    'extracting-questions': 'Extracting questions...',
    'mapping-answers': 'Mapping answers & grading...',
  };

  const displayMessage = message || stepMessages[step] || 'Processing...';

  return (
    <div className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center animate-fade-in">
        <div className="relative w-24 h-24 mb-6">
          <svg
            className="absolute inset-0 w-full h-full animate-sparkle"
            viewBox="0 0 64 64"
            fill="none"
          >
            <path
              d="M32 4L37.5 24.5L58 32L37.5 39.5L32 60L26.5 39.5L6 32L26.5 24.5L32 4Z"
              fill="#F26522"
            />
          </svg>

          <svg
            className="absolute -top-2 -right-2 w-8 h-8 animate-sparkle-fast"
            viewBox="0 0 32 32"
            fill="none"
          >
            <path
              d="M16 2L19 13L30 16L19 19L16 30L13 19L2 16L13 13L16 2Z"
              fill="#FF8A50"
            />
          </svg>

          <svg
            className="absolute -bottom-1 -left-3 w-5 h-5 animate-sparkle-slow"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M10 1L12 8L19 10L12 12L10 19L8 12L1 10L8 8L10 1Z"
              fill="#F26522"
              opacity="0.7"
            />
          </svg>

          <div className="absolute top-0 left-0 w-2 h-2 bg-brand-orange rounded-full opacity-40 animate-sparkle-slow" />
          <div className="absolute bottom-2 right-0 w-1.5 h-1.5 bg-brand-orange-light rounded-full opacity-50 animate-sparkle" />
        </div>

        <h2 className="text-xl font-bold text-brand-dark mb-1">Extracting...</h2>
        <p className="text-sm text-gray-400">This may take a while</p>

        <div className="mt-6 flex items-center gap-2">
          <div className="flex gap-1">
            <StepDot active={step === 'converting' || step === 'extracting-questions' || step === 'mapping-answers'} />
            <StepDot active={step === 'extracting-questions' || step === 'mapping-answers'} />
            <StepDot active={step === 'mapping-answers'} />
          </div>
          <span className="text-xs text-gray-400 ml-1">{displayMessage}</span>
        </div>
      </div>
    </div>
  );
}

function StepDot({ active }: { active: boolean }) {
  return (
    <div
      className={`w-2 h-2 rounded-full transition-all duration-500 ${
        active ? 'bg-brand-orange' : 'bg-gray-200'
      }`}
    />
  );
}
