// Building analysis related type definitions

export interface BuildingFeatures {
  roof?: FeatureInfo;
  basement?: FeatureInfo;
  chimney?: FeatureInfo;
  floor?: FeatureInfo;
  tiles?: FeatureInfo;
  plumbing?: FeatureInfo;
  insulation?: FeatureInfo;
  [key: string]: FeatureInfo | undefined;
}

export interface FeatureInfo {
  present: boolean;
  type?: string;
  material?: string;
  condition?: string;
  description?: string;
  confidence?: number;
}

export interface ImageAnalysisResult {
  location?: string;
  buildingType?: string;
  features: BuildingFeatures;
  overallDescription?: string;
  confidence?: number;
}

export interface AnalysisRequest {
  image: string; // base64 encoded
  format: string;
  customInstructions?: string;
  jsonSchema?: Record<string, unknown> | string;
}

export interface AnalysisResponse {
  success: boolean;
  analysis?: ImageAnalysisResult | Record<string, unknown>;
  error?: string;
}

export interface InstructionRequest {
  instruction: string;
  imageAnalysis: ImageAnalysisResult;
}

export interface InstructionResponse {
  success: boolean;
  result?: Record<string, unknown>;
  error?: string;
  confidence?: number;
}

export interface UploadProgress {
  progress: number;
  status: 'idle' | 'uploading' | 'analyzing' | 'processing' | 'complete' | 'error';
  message?: string;
}