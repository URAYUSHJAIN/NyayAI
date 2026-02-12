import { AppError, ErrorCodes, ErrorMessages } from './errors.js';

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function validateFileType(fileType: string): void {
  if (!ALLOWED_FILE_TYPES.includes(fileType.toLowerCase())) {
    throw new AppError(
      ErrorCodes.INVALID_FILE_TYPE,
      400,
      ErrorMessages[ErrorCodes.INVALID_FILE_TYPE],
      { allowedTypes: ALLOWED_FILE_TYPES, receivedType: fileType }
    );
  }
}

export function validateFileSize(fileSize: number): void {
  if (fileSize > MAX_FILE_SIZE) {
    throw new AppError(
      ErrorCodes.FILE_TOO_LARGE,
      400,
      ErrorMessages[ErrorCodes.FILE_TOO_LARGE],
      { maxSize: MAX_FILE_SIZE, receivedSize: fileSize }
    );
  }
}

export function validateS3Key(s3Key: string): void {
  if (!s3Key || typeof s3Key !== 'string' || s3Key.trim().length === 0) {
    throw new AppError(
      ErrorCodes.INVALID_REQUEST,
      400,
      'S3 key is required'
    );
  }
}

export function validateText(text: string): void {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    throw new AppError(
      ErrorCodes.INVALID_REQUEST,
      400,
      'Text is required'
    );
  }
}

export function validateLanguage(language: string): void {
  if (!['en', 'hi'].includes(language)) {
    throw new AppError(
      ErrorCodes.INVALID_REQUEST,
      400,
      'Language must be either "en" or "hi"'
    );
  }
}
