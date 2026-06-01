'use client';

import React, { useState } from 'react';
import ImageUploader from '@/components/ImageUploader';
import InstructionInput from '@/components/InstructionInput';
import ResultDisplay from '@/components/ResultDisplay';
import { ImageAnalysisResult } from '@/types';
import { AnalysisResponse, InstructionResponse } from '@/types';

export default function Home() {
  const [, setHasImage] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ImageAnalysisResult | undefined>(undefined);
  const [instructionResult, setInstructionResult] = useState<Record<string, unknown> | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessingInstruction, setIsProcessingInstruction] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUploaded = async (imageData: { data: string; format: string; file: File }) => {
    const { data, format } = imageData;
    setHasImage(true);
    setError(null);
    setInstructionResult(undefined);

    // Automatically start analyzing the image
    await analyzeImage(data, format);
  };

  const analyzeImage = async (data: string, format: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: data,
          format: format,
        }),
      });

      const result: AnalysisResponse = await response.json();

      if (result.success && result.analysis) {
        setAnalysisResult(result.analysis);
      } else {
        setError(result.error || 'Image analysis failed');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Network error, please try again later');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInstructionSubmit = async (instruction: string) => {
    if (!analysisResult) return;

    setIsProcessingInstruction(true);
    setError(null);

    try {
      const response = await fetch('/api/process-instruction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instruction: instruction,
          imageAnalysis: analysisResult,
        }),
      });

      const result: InstructionResponse = await response.json();

      if (result.success && result.result) {
        setInstructionResult(result.result);
      } else {
        setError(result.error || 'Instruction processing failed');
      }
    } catch (err) {
      console.error('Instruction processing error:', err);
      setError('Network error, please try again later');
    } finally {
      setIsProcessingInstruction(false);
    }
  };

  const handleClearAll = () => {
    setHasImage(false);
    setAnalysisResult(undefined);
    setInstructionResult(undefined);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Building Analyzer</h1>
                <p className="text-xs text-gray-500">AI-Powered Building Analysis</p>
              </div>
            </div>
            {(analysisResult || instructionResult) && (
              <button
                onClick={handleClearAll}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Upload and Instructions */}
          <div className="space-y-6">
            {/* Image Upload Section */}
            <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Upload Image
              </h2>
              <ImageUploader
                onImageUploaded={handleImageUploaded}
                onError={setError}
              />
            </section>

            {/* Instruction Input Section */}
            <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5" />
                </svg>
                Enter Instruction
              </h2>
              <InstructionInput
                onSubmit={handleInstructionSubmit}
                isLoading={isProcessingInstruction}
                disabled={!analysisResult}
              />
              {!analysisResult && (
                <p className="mt-2 text-xs text-amber-600">
                  Please upload an image and wait for analysis to complete
                </p>
              )}
            </section>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Analysis Results
              </h2>
              <ResultDisplay
                analysisResult={analysisResult}
                instructionResult={instructionResult}
                isLoading={isLoading}
                error={error}
              />
            </section>
          </div>
        </div>

        {/* Features Section */}
        <section className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Upload Image</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Drag and drop or click to upload building images (JPG, PNG, WebP)
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">AI Analysis</h3>
                <p className="text-sm text-gray-600 mt-1">
                  System automatically identifies building features like roof, basement, chimney, etc.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-bold">3</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Extract Information</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Enter instructions to extract specific information, results displayed in JSON format
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}