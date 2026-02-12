import { APIGatewayProxyHandler } from 'aws-lambda';
import { InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { bedrockClient } from '../../shared/aws-clients.js';
import { validateText } from '../../shared/validation.js';
import { successResponse, errorResponse } from '../../shared/response.js';
import { AppError, ErrorCodes, ErrorMessages } from '../../shared/errors.js';
import { TranslateRequest, TranslateTextResponse } from './types.js';

const MODEL_ID = 'anthropic.claude-3-haiku-20240307-v1:0';

function createTranslationPrompt(text: string): string {
  return `Translate the following English text to Hindi. Maintain the structure and formatting.

English text:
${text}

Provide only the Hindi translation, no additional commentary.`;
}

export const handler: APIGatewayProxyHandler = async (event, context) => {
  try {
    // Parse request body
    const body: TranslateRequest = JSON.parse(event.body || '{}');
    const { text } = body;

    // Validate input
    validateText(text);

    console.log('Translating text to Hindi...');

    // Create translation prompt
    const prompt = createTranslationPrompt(text);

    // Invoke Bedrock for translation
    const command = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 4096,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    const response = await bedrockClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));

    // Extract translated text
    const translatedText = responseBody.content[0].text;

    console.log('Translation completed successfully');

    const result: TranslateTextResponse = {
      translatedText,
      language: 'hi',
    };

    return successResponse(result);
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error, context.requestId);
    }

    console.error('Translation error:', error);
    const translationError = new AppError(
      ErrorCodes.TRANSLATION_FAILED,
      500,
      ErrorMessages[ErrorCodes.TRANSLATION_FAILED]
    );
    return errorResponse(translationError, context.requestId);
  }
};
