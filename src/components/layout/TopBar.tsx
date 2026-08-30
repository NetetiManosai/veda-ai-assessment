'use client';

import React from 'react';
import { ArrowLeft, HelpCircle, Bell, Star, ChevronDown } from 'lucide-react';

interface TopBarProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export default function TopBar({ title = 'Exams', showBack = true, onBack }: TopBarProps) {
  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        {showBack && (
          <button
            onClick={onBack}
            className="text-gray-500 hover:text-gray-700 transition-colors p-1"
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <div className="flex items-center gap-1.5 text-sm text-gray-500">
          <FileIcon />
          <span className="font-medium">{title}</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
          <HelpCircle size={18} />
        </button>
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-orange rounded-full" />
        </button>
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
          <Star size={18} />
        </button>

        <div className="flex items-center gap-2 ml-2 pl-2 border-l border-gray-100">
          <div className="w-8 h-8 rounded-full bg-brand-orange flex items-center justify-center text-white text-xs font-semibold">
            MR
          </div>
          <span className="text-sm font-medium text-brand-dark hidden lg:inline">
            Madhur Rastogi
          </span>
          <ChevronDown size={14} className="text-gray-400 hidden lg:inline" />
        </div>
      </div>
    </header>
  );
}

function FileIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-gray-400">
      <rect x="2" y="1" width="10" height="12" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <line x1="5" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1" />
      <line x1="5" y1="7.5" x2="9" y2="7.5" stroke="currentColor" strokeWidth="1" />
      <line x1="5" y1="10" x2="7.5" y2="10" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
