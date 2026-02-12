import { TranslateResponse } from '../../shared/types.js';

export interface TranslateRequest {
  documentId: string;
  text: string;
}

export type TranslateTextResponse = TranslateResponse;
