export type DocumentStatus = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';

export interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  s3Key: string;
  uploadedAt: Date;
  status: DocumentStatus;
}

export interface Deadline {
  id: string;
  date: string;
  description: string;
  urgency: 'low' | 'medium' | 'high';
}

export interface Action {
  id: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  completed?: boolean;
}

export interface ExplanationSection {
  title: string;
  content: string;
}

export interface Explanation {
  summary: string;
  sections: ExplanationSection[];
}

export interface Translation {
  text: string;
  language: 'hi';
  translatedAt: Date;
}

export interface Audio {
  url: string;
  duration: number;
  language: 'en' | 'hi';
  expiresAt: Date;
}

export interface ProcessedDocument {
  documentId: string;
  originalText: string;
  explanation: Explanation;
  deadlines: Deadline[];
  actions: Action[];
  translation?: Translation;
  audio?: Audio;
}
