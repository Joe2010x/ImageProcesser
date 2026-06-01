import {
  ImageAnalysisResult,
  AnalysisRequest,
  InstructionRequest,
} from '@/types';

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

// Default model configuration
const DEFAULT_VISION_MODEL = 'openai/gpt-4o';
const DEFAULT_LANGUAGE_MODEL = 'openai/gpt-4o';

interface OpenRouterConfig {
  apiKey: string;
  siteUrl?: string;
  siteName?: string;
  visionModel?: string;
  languageModel?: string;
}

class OpenRouterClient {
  private apiKey: string;
  private headers: HeadersInit;
  private visionModel: string;
  private languageModel: string;

  constructor(config: OpenRouterConfig) {
    this.apiKey = config.apiKey;
    this.visionModel = config.visionModel || DEFAULT_VISION_MODEL;
    this.languageModel = config.languageModel || DEFAULT_LANGUAGE_MODEL;
    
    this.headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': config.siteUrl || 'http://localhost:3000',
      'X-Title': config.siteName || 'Building Analyzer',
    };
  }

  /**
   * Analyze building image
   * Uses vision model to identify building features in the image
   */
  async analyzeBuildingImage(request: AnalysisRequest): Promise<ImageAnalysisResult | Record<string, unknown>> {
    const { image, format, customInstructions, jsonSchema } = request;
    
    // Build image data URL
    const imageUrl = `data:image/${format};base64,${image}`;

    let systemPrompt = `You are an expert building inspector and architect. Analyze the uploaded image and identify building features including:
- Location/context (what type of area, urban/rural, etc.)
- Building type (residential, commercial, industrial, etc.)
- Roof type, material, and condition
- Basement presence and characteristics
- Chimney presence and type
- Floor types and materials
- Tiles (if visible)
- Plumbing elements (if visible)
- Insulation (if visible)

Provide detailed observations for each feature that is present in the image. If a feature is not visible or cannot be determined, indicate that clearly.`;

    if (customInstructions) {
      systemPrompt = `You are an expert building inspector and architect. Analyze the uploaded image according to the following instructions:\n\n${customInstructions}`;
    }

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: this.visionModel,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Please analyze this building image and identify all visible architectural features.',
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        max_tokens: 2000,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    // Parse AI response into structured data
    return this.parseAnalysisResponse(content, jsonSchema);
  }

  /**
   * Process user instruction
   * Extract specific information based on user instruction from image analysis results
   */
  async processInstruction(request: InstructionRequest): Promise<Record<string, unknown>> {
    const { instruction, imageAnalysis } = request;

    const systemPrompt = `You are a data extraction specialist. Based on the building analysis provided, extract information according to the user's instruction and return it as structured JSON data.

The analysis data is provided as context. Extract only the information requested by the user's instruction.

Return ONLY raw JSON with no markdown, no code fences, no explanation.`;

    const userMessage = `Based on the following building analysis, please ${instruction}

Building Analysis:
${JSON.stringify(imageAnalysis, null, 2)}

Return the extracted information as JSON.`;

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: this.languageModel,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: userMessage,
          },
        ],
        max_tokens: 1500,
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';

    try {
      const cleaned = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      return JSON.parse(cleaned);
    } catch {
      // If AI response is not valid JSON, try to extract JSON part
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('Failed to parse AI response as JSON');
    }
  }

  /**
   * Parse AI image analysis response
   * Convert natural language description to structured data
   */
  private async parseAnalysisResponse(content: string, jsonSchema?: Record<string, unknown> | string): Promise<ImageAnalysisResult | Record<string, unknown>> {
    // Use language model to structure the analysis results
    
    const schemaToUse = jsonSchema 
      ? (typeof jsonSchema === 'string' ? jsonSchema : JSON.stringify(jsonSchema, null, 2))
      : `{
      "location": "description of location/context",
      "buildingType": "type of building",
      "features": {
        "roof": { "present": true/false, "type": "...", "material": "...", "condition": "...", "description": "..." },
        "basement": { "present": true/false, "type": "...", "description": "..." },
        "chimney": { "present": true/false, "type": "...", "material": "...", "description": "..." },
        "floor": { "present": true/false, "type": "...", "material": "...", "description": "..." },
        "tiles": { "present": true/false, "type": "...", "material": "...", "description": "..." },
        "plumbing": { "present": true/false, "type": "...", "description": "..." },
        "insulation": { "present": true/false, "type": "...", "description": "..." }
      },
      "overallDescription": "overall description of the building",
      "confidence": 0.85
    }`;

    let extraInstructions = jsonSchema 
      ? `Ensure the output adheres strictly to the provided JSON structure.` 
      : `For features not visible or mentioned, set "present": false.\n    Only include information that can be reasonably inferred from the analysis.`;

    const systemPrompt = `Convert the following building analysis into structured JSON format.
    
    Required structure:
    ${schemaToUse}
    
    ${extraInstructions}
    Return ONLY raw JSON with no markdown, no code fences, no explanation.`;

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: this.languageModel,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `Convert this analysis to structured JSON:\n\n${content}`,
          },
        ],
        max_tokens: 1500,
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      // If structuring fails, return basic analysis results
      return {
        features: {},
        overallDescription: content,
        confidence: 0.5,
      };
    }

    const data = await response.json();
    const structuredContent = data.choices?.[0]?.message?.content || '{}';

    try {
      const cleaned = structuredContent.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      return JSON.parse(cleaned);
    } catch {
      // Try to extract JSON object from response
      const jsonMatch = structuredContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[0]);
        } catch {
          // fall through
        }
      }
      return {
        features: {},
        overallDescription: content,
        confidence: 0.5,
      };
    }
  }
}

// Create default OpenRouter client instance
export function createOpenRouterClient(): OpenRouterClient {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const siteUrl = process.env.OPENROUTER_SITE_URL;
  const siteName = process.env.OPENROUTER_SITE_NAME;
  const visionModel = process.env.OPENROUTER_VISION_MODEL;
  const languageModel = process.env.OPENROUTER_LANGUAGE_MODEL;

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY environment variable is not set');
  }

  return new OpenRouterClient({
    apiKey,
    siteUrl,
    siteName,
    visionModel,
    languageModel,
  });
}

export default OpenRouterClient;