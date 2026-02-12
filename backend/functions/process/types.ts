import { ProcessResponse } from '../../shared/types.js';

export interface ProcessRequest {
  s3Key: string;
}

export type ProcessDocumentResponse = ProcessResponse;
