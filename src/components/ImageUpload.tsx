'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  preview: string | null;
}

/**
 * 문제 사진 업로드 드래그앤드롭 컴포넌트
 */
export default function ImageUpload({ onImageSelect, preview }: ImageUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onImageSelect(acceptedFiles[0]);
      }
      setIsDragActive(false);
    },
    [onImageSelect]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
    multiple: false,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  return (
    <div
      {...getRootProps()}
      className={`upload-zone ${isDragActive ? 'upload-zone-active' : ''}`}
    >
      <input {...getInputProps()} />
      {preview ? (
        <div className="flex flex-col items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="업로드된 문제"
            className="max-h-64 max-w-full rounded-xl shadow-md object-contain"
          />
          <p className="text-sm text-blue-600 font-medium">클릭하거나 다른 사진을 드래그하여 교체</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="upload-icon">
            <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-blue-400" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-blue-800 font-semibold text-lg">문제 사진을 업로드하세요</p>
            <p className="text-blue-500 text-sm mt-1">클릭하거나 드래그 &amp; 드롭</p>
            <p className="text-blue-400 text-xs mt-1">PNG, JPG, JPEG, WEBP 지원</p>
          </div>
        </div>
      )}
    </div>
  );
}
