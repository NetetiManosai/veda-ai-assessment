'use client';

import React, { useCallback, useRef, useState } from 'react';
import { Upload, X, FileText } from 'lucide-react';
import { UploadedFile } from '@/types';
import { formatFileSize, isPdf, isImage } from '@/lib/pdf-utils';

interface FileUploadZoneProps {
  label: string;
  accentColor: string;
  file: UploadedFile | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function FileUploadZone({
  label,
  file,
  onFileSelect,
  onRemove,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    (f: File) => {
      setError(null);

      if (!isPdf(f) && !isImage(f)) {
        setError('Please upload a PDF or image file');
        return;
      }

      if (f.size > MAX_FILE_SIZE) {
        setError('File size exceeds 10MB limit');
        return;
      }

      onFileSelect(f);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleClick = useCallback(() => {
    if (!file) {
      inputRef.current?.click();
    }
  }, [file]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
      e.target.value = '';
    },
    [handleFile]
  );

  if (!file) {
    return (
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`upload-zone flex flex-col items-center justify-center py-8 md:py-10 px-4 ${
          dragOver ? 'drag-over' : ''
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/*"
          onChange={handleInputChange}
          className="hidden"
        />
        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center mb-3">
          <Upload size={20} className="text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-700">
          Upload <span className="text-brand-orange">{label}</span>
        </p>
        <p className="text-xs text-gray-400 mt-1">Max 10MB</p>
        {error && (
          <p className="text-xs text-red-500 mt-2 text-center">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className="upload-zone has-file flex items-center gap-3 py-4 px-4 md:px-5">
      <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
        <FileText size={20} className="text-red-500" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-brand-dark truncate">{file.name}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {formatFileSize(file.size)}
          {file.type === 'pdf' && ` • ${file.pageCount} Page${file.pageCount !== 1 ? 's' : ''}`}
        </p>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors flex-shrink-0"
      >
        <X size={12} className="text-gray-500" />
      </button>
    </div>
  );
}
