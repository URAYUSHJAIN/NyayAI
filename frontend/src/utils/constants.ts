export const APP_NAME = 'NyayAI';

export const FILE_CONSTRAINTS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
  ALLOWED_EXTENSIONS: ['pdf', 'jpg', 'jpeg', 'png'],
};

export const API_TIMEOUTS = {
  UPLOAD: 60000, // 1 minute
  PROCESS: 300000, // 5 minutes
  TRANSLATE: 60000, // 1 minute
  AUDIO: 60000, // 1 minute
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Connection lost. Please check your internet connection.',
  UPLOAD_FAILED: 'Failed to upload document. Please try again.',
  PROCESS_FAILED: 'Failed to process document. Please try again.',
  TRANSLATE_FAILED: 'Translation failed. English version is still available.',
  AUDIO_FAILED: 'Audio generation failed. Text version is still available.',
  INVALID_FILE: 'Please select a valid PDF or image file.',
  FILE_TOO_LARGE: 'File size must be under 10MB.',
  UNKNOWN_ERROR: 'Something went wrong. Please try again.',
};

export const SUCCESS_MESSAGES = {
  UPLOAD_COMPLETE: 'Document uploaded successfully',
  PROCESS_COMPLETE: 'Document processed successfully',
  TRANSLATE_COMPLETE: 'Translation completed',
  AUDIO_COMPLETE: 'Audio generated successfully',
};

export const LEGAL_DISCLAIMER = `
NyayAI provides AI-generated explanations of legal documents for 
informational purposes only. This is not legal advice. For legal 
matters, please consult a qualified attorney. We do not guarantee 
the accuracy or completeness of AI-generated content.
`;
