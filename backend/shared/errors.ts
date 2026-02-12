export class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export const ErrorCodes = {
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  DOCUMENT_NOT_FOUND: 'DOCUMENT_NOT_FOUND',
  TEXTRACT_FAILED: 'TEXTRACT_FAILED',
  BEDROCK_FAILED: 'BEDROCK_FAILED',
  TRANSLATION_FAILED: 'TRANSLATION_FAILED',
  AUDIO_FAILED: 'AUDIO_FAILED',
  INVALID_REQUEST: 'INVALID_REQUEST',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export const ErrorMessages = {
  [ErrorCodes.INVALID_FILE_TYPE]: 'Only PDF and image files are supported',
  [ErrorCodes.FILE_TOO_LARGE]: 'File size must be under 10MB',
  [ErrorCodes.DOCUMENT_NOT_FOUND]: 'Document not found',
  [ErrorCodes.TEXTRACT_FAILED]: 'Failed to extract text from document',
  [ErrorCodes.BEDROCK_FAILED]: 'Failed to generate explanation',
  [ErrorCodes.TRANSLATION_FAILED]: 'Failed to translate text',
  [ErrorCodes.AUDIO_FAILED]: 'Failed to generate audio',
  [ErrorCodes.INVALID_REQUEST]: 'Invalid request parameters',
  [ErrorCodes.INTERNAL_ERROR]: 'An unexpected error occurred',
} as const;
