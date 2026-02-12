const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export interface ValidationError {
  field: string;
  message: string;
}

export function validateFileType(file: File): ValidationError | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type.toLowerCase())) {
    return {
      field: 'fileType',
      message: 'Please upload a PDF or image file (JPEG, PNG)',
    };
  }
  return null;
}

export function validateFileSize(file: File): ValidationError | null {
  if (file.size > MAX_FILE_SIZE) {
    return {
      field: 'fileSize',
      message: `File size must be under ${formatFileSize(MAX_FILE_SIZE)}`,
    };
  }
  return null;
}

export function validateFile(file: File): ValidationError | null {
  const typeError = validateFileType(file);
  if (typeError) return typeError;

  const sizeError = validateFileSize(file);
  if (sizeError) return sizeError;

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export function getFileExtension(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() || '';
}

export function isValidFileExtension(fileName: string): boolean {
  const ext = getFileExtension(fileName);
  return ['pdf', 'jpg', 'jpeg', 'png'].includes(ext);
}
