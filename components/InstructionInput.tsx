'use client';

import React, { useState, useRef, useEffect } from 'react';

interface InstructionInputProps {
  onSubmit: (instruction: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

// Preset instruction templates
const PRESET_INSTRUCTIONS = [
  {
    label: 'Extract Roof Info',
    instruction: 'Extract all information about the roof, including type, material, and condition',
  },
  {
    label: 'Extract Building Features',
    instruction: 'Extract all visible building features, including basement, chimney, floors, etc.',
  },
  {
    label: 'Generate Inspection Report',
    instruction: 'Generate a building structure inspection report based on the image analysis, including all observed features and recommendations',
  },
  {
    label: 'Extract Materials',
    instruction: 'Extract information about all building materials visible in the image, including roof, floors, walls, etc.',
  },
];

export const InstructionInput: React.FC<InstructionInputProps> = ({
  onSubmit,
  isLoading,
  disabled = false,
}) => {
  const [instruction, setInstruction] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (instruction.trim() && !isLoading && !disabled) {
      onSubmit(instruction.trim());
    }
  };

  const handlePresetClick = (presetInstruction: string) => {
    setInstruction(presetInstruction);
    textareaRef.current?.focus();
  };

  // Auto-adjust textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [instruction]);

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Preset instruction buttons */}
        <div className="flex flex-wrap gap-2">
          {PRESET_INSTRUCTIONS.map((preset, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handlePresetClick(preset.instruction)}
              disabled={isLoading || disabled}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Custom instruction input */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Enter your instruction, e.g., extract all roof-related information or generate a complete building inspection report"
            className="w-full px-4 py-3 pr-24 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed transition-all"
            rows={3}
            disabled={isLoading || disabled}
          />
          <button
            type="submit"
            disabled={!instruction.trim() || isLoading || disabled}
            className="absolute right-2 bottom-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-md hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing
              </span>
            ) : (
              'Submit'
            )}
          </button>
        </div>
      </form>

      <p className="mt-2 text-xs text-gray-500">
        Tip: Use preset instructions or enter custom instructions to extract specific building information
      </p>
    </div>
  );
};

export default InstructionInput;