import { NextRequest, NextResponse } from 'next/server';
import { createOpenRouterClient } from '@/lib/openrouter';
import { InstructionRequest, InstructionResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: InstructionRequest = await request.json();
    
    // Validate request data
    if (!body.instruction || !body.imageAnalysis) {
      return NextResponse.json<InstructionResponse>(
        {
          success: false,
          error: 'Missing required parameters: instruction and imageAnalysis',
        },
        { status: 400 }
      );
    }

    // Create OpenRouter client and process instruction
    const client = createOpenRouterClient();
    const result = await client.processInstruction(body);

    return NextResponse.json<InstructionResponse>({
      success: true,
      result,
    });
  } catch (error) {
    console.error('Instruction processing error:', error);
    
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'An unknown error occurred during instruction processing';

    return NextResponse.json<InstructionResponse>(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Building Analyzer API - Instruction Processing Service',
    description: 'Extract specific information based on user instructions from image analysis results',
  });
}