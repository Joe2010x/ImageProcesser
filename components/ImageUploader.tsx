'use client';

import React, { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { validateFile, fileToBase64 } from '@/lib/utils';
import { UploadProgress } from '@/types';

interface ImageUploaderProps {
  onImageUploaded: (imageData: { data: string; format: string; file: File }) => void;
  onError: (error: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageUploaded,
  onError,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({
    progress: 0,
    status: 'idle',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = useCallback(async (file: File) => {
    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      onError(validation.error || 'File validation failed');
      return;
    }

    setUploadProgress({
      progress: 0,
      status: 'uploading',
      message: 'Processing image...',
    });

    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Convert to base64
      const { data, format } = await fileToBase64(file);
      
      setUploadProgress({
        progress: 100,
        status: 'complete',
        message: 'Image processing complete',
      });

      // Notify parent component
      onImageUploaded({ data, format, file });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Image processing failed';
      onError(errorMessage);
      setUploadProgress({
        progress: 0,
        status: 'error',
        message: errorMessage,
      });
    }
  }, [onImageUploaded, onError]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  }, [processFile]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  }, [processFile]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const clearImage = () => {
    setPreview(null);
    setUploadProgress({ progress: 0, status: 'idle' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200
          ${isDragging 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
          }
          ${preview ? 'cursor-default' : 'cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={preview ? undefined : handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
          disabled={!!preview}
        />

        {preview ? (
          <div className="relative w-full flex justify-center">
            <div className="relative" style={{ width: 'auto', height: '256px' }}>
              <Image
                src={preview}
                alt="Preview image"
                width={400}
                height={256}
                className="rounded-lg shadow-md object-contain"
                unoptimized
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearImage();
                }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors z-10"
                title="Remove image"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-8">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12c-4 0-8 3.2-8 7.2V34c0 4 4 7.2 8 7.2h16c4 0 8-3.2 8-7.2V16L28 8z"
                strokeWidth="2"
                stroke="currentColor"
              />
              <path d="M28 8v8h8" strokeWidth="2" stroke="currentColor" />
              <path d="M16 28l4-4 6 6" strokeWidth="2" stroke="currentColor" />
            </svg>
            <p className="mt-4 text-sm text-gray-600">
              <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Supports JPG, PNG, WebP formats, max 10MB
            </p>
          </div>
        )}
      </div>

      {uploadProgress.status === 'uploading' && (
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress.progress}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-gray-600 text-center">
            {uploadProgress.message}
          </p>
        </div>
      )}

      {uploadProgress.status === 'error' && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600 text-center">
            {uploadProgress.message}
          </p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;