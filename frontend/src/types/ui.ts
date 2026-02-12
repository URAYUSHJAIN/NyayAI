import { Document, ProcessedDocument } from './document';

export interface AppState {
  document: {
    file: File | null;
    s3Key: string | null;
    uploadProgress: number;
    status: 'idle' | 'uploading' | 'processing' | 'complete' | 'error';
  };
  results: {
    originalText: string | null;
    explanation: string | null;
    translation: string | null;
    deadlines: any[];
    actions: any[];
    audioUrl: string | null;
  };
  ui: {
    language: 'en' | 'hi';
    isAudioPlaying: boolean;
    error: string | null;
  };
}

export type AppAction =
  | { type: 'SET_FILE'; payload: File }
  | { type: 'SET_UPLOAD_PROGRESS'; payload: number }
  | { type: 'SET_STATUS'; payload: AppState['document']['status'] }
  | { type: 'SET_S3_KEY'; payload: string }
  | { type: 'SET_RESULTS'; payload: ProcessedDocument }
  | { type: 'SET_TRANSLATION'; payload: string }
  | { type: 'SET_AUDIO_URL'; payload: string }
  | { type: 'SET_LANGUAGE'; payload: 'en' | 'hi' }
  | { type: 'SET_AUDIO_PLAYING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' };

export interface AppError {
  type: 'api' | 'network' | 'validation' | 'unknown';
  message: string;
  recoverable: boolean;
}
