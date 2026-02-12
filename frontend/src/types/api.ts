import { Deadline, Action, ExplanationSection } from './document';

// Request types
export interface UploadPresignedRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface ProcessDocumentRequest {
  s3Key: string;
}

export interface TranslateTextRequest {
  documentId: string;
  text: string;
}

export interface GenerateAudioRequest {
  text: string;
  language: 'en' | 'hi';
}

// Response types
export interface UploadPresignedResponse {
  uploadUrl: string;
  s3Key: string;
  expiresIn: number;
}

export interface ProcessDocumentResponse {
  documentId: string;
  originalText: string;
  explanation: {
    summary: string;
    sections: ExplanationSection[];
  };
  deadlines: Deadline[];
  actions: Action[];
}

export interface TranslateTextResponse {
  translatedText: string;
  language: 'hi';
}

export interface GenerateAudioResponse {
  audioUrl: string;
  duration: number;
  expiresIn: number;
}

// Error response
export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    requestId: string;
  };
}
