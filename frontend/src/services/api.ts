import {
  UploadPresignedRequest,
  UploadPresignedResponse,
  ProcessDocumentRequest,
  ProcessDocumentResponse,
  TranslateTextRequest,
  TranslateTextResponse,
  GenerateAudioRequest,
  GenerateAudioResponse,
  ApiErrorResponse,
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number = 3
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      return response;
    } catch (error) {
      if (i === retries - 1) throw error;
      // Exponential backoff
      await new Promise((resolve) => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
  throw new Error('Max retries exceeded');
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData: ApiErrorResponse = await response.json();
    throw new ApiError(
      errorData.error.code,
      response.status,
      errorData.error.message,
      errorData.error.details
    );
  }
  return response.json();
}

export const api = {
  async uploadPresigned(
    request: UploadPresignedRequest
  ): Promise<UploadPresignedResponse> {
    const response = await fetchWithRetry(`${API_BASE_URL}/upload/presigned`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    return handleResponse<UploadPresignedResponse>(response);
  },

  async uploadToS3(
    presignedUrl: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      xhr.open('PUT', presignedUrl);
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.send(file);
    });
  },

  async processDocument(
    request: ProcessDocumentRequest
  ): Promise<ProcessDocumentResponse> {
    const response = await fetchWithRetry(`${API_BASE_URL}/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    return handleResponse<ProcessDocumentResponse>(response);
  },

  async translateText(
    request: TranslateTextRequest
  ): Promise<TranslateTextResponse> {
    const response = await fetchWithRetry(`${API_BASE_URL}/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    return handleResponse<TranslateTextResponse>(response);
  },

  async generateAudio(
    request: GenerateAudioRequest
  ): Promise<GenerateAudioResponse> {
    const response = await fetchWithRetry(`${API_BASE_URL}/audio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    return handleResponse<GenerateAudioResponse>(response);
  },
};

export { ApiError };
