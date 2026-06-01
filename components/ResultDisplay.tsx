'use client';

import React, { useState } from 'react';
import { formatJson, copyToClipboard, downloadJson } from '@/lib/utils';
import { ImageAnalysisResult } from '@/types';

interface ResultDisplayProps {
  analysisResult?: ImageAnalysisResult;
  instructionResult?: Record<string, unknown>;
  isLoading?: boolean;
  error?: string | null;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({
  analysisResult,
  instructionResult,
  isLoading = false,
  error = null,
}) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'instruction'>('analysis');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const dataToCopy = activeTab === 'analysis' ? analysisResult : instructionResult;
    if (dataToCopy) {
      const success = await copyToClipboard(formatJson(dataToCopy));
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleDownload = () => {
    const dataToDownload = activeTab === 'analysis' ? analysisResult : instructionResult;
    if (dataToDownload) {
      const filename = activeTab === 'analysis' ? 'building-analysis' : 'instruction-result';
      downloadJson(dataToDownload, filename);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-4">
            <svg className="animate-spin h-8 w-8 text-blue-500" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-gray-600">Analyzing image...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-red-50 rounded-lg shadow-sm border border-red-200 p-6">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="font-medium text-red-800">Analysis Failed</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const hasAnalysisResult = analysisResult && Object.keys(analysisResult).length > 0;
  const hasInstructionResult = instructionResult && Object.keys(instructionResult).length > 0;

  if (!hasAnalysisResult && !hasInstructionResult) {
    return (
      <div className="w-full bg-gray-50 rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="mt-4 text-gray-600">Upload an image to see analysis results here</p>
        </div>
      </div>
    );
  }

  const currentData = activeTab === 'analysis' ? analysisResult : instructionResult;

  return (
    <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-4 px-6" aria-label="Tabs">
          {hasAnalysisResult && (
            <button
              onClick={() => setActiveTab('analysis')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analysis'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Image Analysis
            </button>
          )}
          {hasInstructionResult && (
            <button
              onClick={() => setActiveTab('instruction')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'instruction'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Instruction Result
            </button>
          )}
        </nav>
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-2 px-6 py-3 border-b border-gray-100 bg-gray-50">
        <button
          onClick={handleCopy}
          className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2"
        >
          {copied ? (
            <>
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy JSON
            </>
          )}
        </button>
        <button
          onClick={handleDownload}
          className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download JSON
        </button>
      </div>

      {/* JSON content display */}
      <div className="p-6">
        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm leading-relaxed">
          <code>{formatJson(currentData)}</code>
        </pre>
      </div>
    </div>
  );
};

export default ResultDisplay;