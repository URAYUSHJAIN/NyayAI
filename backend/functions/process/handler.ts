import { APIGatewayProxyHandler } from 'aws-lambda';
import { randomUUID } from 'crypto';
import { validateS3Key } from '../../shared/validation.js';
import { successResponse, errorResponse } from '../../shared/response.js';
import { extractTextFromDocument } from './textract.js';
import { generateSimplifiedExplanation } from './bedrock.js';
import { ProcessRequest, ProcessDocumentResponse } from './types.js';

const DOCUMENTS_BUCKET = process.env.DOCUMENTS_BUCKET!;

export const handler: APIGatewayProxyHandler = async (event, context) => {
  try {
    // Parse request body
    const body: ProcessRequest = JSON.parse(event.body || '{}');
    const { s3Key } = body;

    // Validate input
    validateS3Key(s3Key);

    console.log(`Processing document: ${s3Key}`);

    // Step 1: Extract text using Textract
    console.log('Extracting text with Textract...');
    const textractResult = await extractTextFromDocument(
      DOCUMENTS_BUCKET,
      s3Key
    );
    console.log(`Text extracted. Confidence: ${textractResult.confidence}%`);

    // Step 2: Generate simplified explanation using Bedrock
    console.log('Generating explanation with Bedrock...');
    const explanation = await generateSimplifiedExplanation(
      textractResult.text
    );
    console.log('Explanation generated successfully');

    // Generate document ID
    const documentId = randomUUID();

    // Build response
    const response: ProcessDocumentResponse = {
      documentId,
      originalText: textractResult.text,
      explanation: {
        summary: explanation.summary,
        sections: explanation.sections,
      },
      deadlines: explanation.deadlines,
      actions: explanation.actions,
    };

    return successResponse(response);
  } catch (error) {
    return errorResponse(error, context.requestId);
  }
};
