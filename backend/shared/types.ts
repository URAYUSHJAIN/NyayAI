// Lambda event types
export interface UploadEvent {
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface ProcessEvent {
  s3Key: string;
}

export interface TranslateEvent {
  documentId: string;
  text: string;
}

export interface AudioEvent {
  text: string;
  language: 'en' | 'hi';
}

// Response types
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
}

export interface ExplanationSection {
  title: string;
  content: string;
}

export interface ProcessResponse {
  documentId: string;
  originalText: string;
  explanation: {
    summary: string;
    sections: ExplanationSection[];
  };
  deadlines: Deadline[];
  actions: Action[];
}

export interface TranslateResponse {
  translatedText: string;
  language: 'hi';
}

export interface AudioResponse {
  audioUrl: string;
  duration: number;
  expiresIn: number;
}
