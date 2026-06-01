import { NextRequest, NextResponse } from 'next/server';
import { createOpenRouterClient } from '@/lib/openrouter';
import { AnalysisRequest, AnalysisResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRequest = await request.json();
    
    // Validate request data
    if (!body.image || !body.format) {
      return NextResponse.json<AnalysisResponse>(
        {
          success: false,
          error: 'Missing required parameters: image and format',
        },
        { status: 400 }
      );
    }

    // Create OpenRouter client and analyze image
    const client = createOpenRouterClient();
    const analysis = await client.analyzeBuildingImage(body);

    return NextResponse.json<AnalysisResponse>({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('Image analysis error:', error);
    
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'An unknown error occurred during image analysis';

    return NextResponse.json<AnalysisResponse>(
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
    message: 'Building Analyzer API - Image Analysis Service',
    endpoints: {
      analyze: 'POST /api/analyze-image',
      process: 'POST /api/process-instruction',
    },
  });
}