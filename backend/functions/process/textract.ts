import { DetectDocumentTextCommand } from '@aws-sdk/client-textract';
import { textractClient } from '../../shared/aws-clients.js';
import { AppError, ErrorCodes, ErrorMessages } from '../../shared/errors.js';

export interface TextractResult {
  text: string;
  confidence: number;
}

export async function extractTextFromDocument(
  bucket: string,
  key: string
): Promise<TextractResult> {
  try {
    const command = new DetectDocumentTextCommand({
      Document: {
        S3Object: {
          Bucket: bucket,
          Name: key,
        },
      },
    });

    const response = await textractClient.send(command);

    if (!response.Blocks || response.Blocks.length === 0) {
      throw new AppError(
        ErrorCodes.TEXTRACT_FAILED,
        500,
        'No text found in document'
      );
    }

    // Extract text from LINE blocks
    const lines = response.Blocks.filter((block) => block.BlockType === 'LINE')
      .map((block) => block.Text)
      .filter((text): text is string => text !== undefined);

    if (lines.length === 0) {
      throw new AppError(
        ErrorCodes.TEXTRACT_FAILED,
        500,
        'No text could be extracted from document'
      );
    }

    const extractedText = lines.join('\n');

    // Calculate average confidence
    const confidenceScores = response.Blocks.filter(
      (block) => block.Confidence !== undefined
    ).map((block) => block.Confidence!);

    const averageConfidence =
      confidenceScores.length > 0
        ? confidenceScores.reduce((a, b) => a + b, 0) / confidenceScores.length
        : 0;

    return {
      text: extractedText,
      confidence: averageConfidence,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error('Textract error:', error);
    throw new AppError(
      ErrorCodes.TEXTRACT_FAILED,
      500,
      ErrorMessages[ErrorCodes.TEXTRACT_FAILED]
    );
  }
}
