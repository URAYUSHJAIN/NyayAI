import { APIGatewayProxyHandler } from 'aws-lambda';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import { s3Client } from '../../shared/aws-clients.js';
import { validateFileType, validateFileSize } from '../../shared/validation.js';
import { successResponse, errorResponse } from '../../shared/response.js';
import { UploadPresignedRequest, UploadPresignedResponse } from './types.js';

const DOCUMENTS_BUCKET = process.env.DOCUMENTS_BUCKET!;
const PRESIGNED_URL_EXPIRATION = 300; // 5 minutes

export const handler: APIGatewayProxyHandler = async (event, context) => {
  try {
    // Parse request body
    const body: UploadPresignedRequest = JSON.parse(event.body || '{}');
    const { fileName, fileType, fileSize } = body;

    // Validate inputs
    validateFileType(fileType);
    validateFileSize(fileSize);

    // Generate unique S3 key
    const fileExtension = fileName.split('.').pop();
    const uniqueId = randomUUID();
    const s3Key = `documents/${uniqueId}/${fileName}`;

    // Create presigned URL for upload
    const command = new PutObjectCommand({
      Bucket: DOCUMENTS_BUCKET,
      Key: s3Key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, {
      expiresIn: PRESIGNED_URL_EXPIRATION,
    });

    const response: UploadPresignedResponse = {
      uploadUrl,
      s3Key,
      expiresIn: PRESIGNED_URL_EXPIRATION,
    };

    return successResponse(response);
  } catch (error) {
    return errorResponse(error, context.requestId);
  }
};
