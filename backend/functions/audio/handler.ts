import { APIGatewayProxyHandler } from 'aws-lambda';
import { SynthesizeSpeechCommand } from '@aws-sdk/client-polly';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import { pollyClient, s3Client } from '../../shared/aws-clients.js';
import { validateText, validateLanguage } from '../../shared/validation.js';
import { successResponse, errorResponse } from '../../shared/response.js';
import { AppError, ErrorCodes, ErrorMessages } from '../../shared/errors.js';
import { AudioRequest, GenerateAudioResponse } from './types.js';

const AUDIO_BUCKET = process.env.AUDIO_BUCKET!;
const AUDIO_URL_EXPIRATION = 3600; // 1 hour

export const handler: APIGatewayProxyHandler = async (event, context) => {
  try {
    // Parse request body
    const body: AudioRequest = JSON.parse(event.body || '{}');
    const { text, language } = body;

    // Validate inputs
    validateText(text);
    validateLanguage(language);

    console.log(`Generating audio for language: ${language}`);

    // Select voice based on language
    const voiceId = language === 'hi' ? 'Aditi' : 'Joanna';

    // Generate audio using Polly
    const synthesizeCommand = new SynthesizeSpeechCommand({
      Text: text,
      OutputFormat: 'mp3',
      VoiceId: voiceId,
      Engine: 'neural',
      TextType: 'text',
      SampleRate: '24000',
    });

    const pollyResponse = await pollyClient.send(synthesizeCommand);

    if (!pollyResponse.AudioStream) {
      throw new AppError(
        ErrorCodes.AUDIO_FAILED,
        500,
        'No audio stream received from Polly'
      );
    }

    // Convert audio stream to buffer
    const audioBuffer = await streamToBuffer(pollyResponse.AudioStream);

    // Generate unique S3 key for audio file
    const audioKey = `audio/${randomUUID()}.mp3`;

    // Upload audio to S3
    const putCommand = new PutObjectCommand({
      Bucket: AUDIO_BUCKET,
      Key: audioKey,
      Body: audioBuffer,
      ContentType: 'audio/mpeg',
    });

    await s3Client.send(putCommand);

    // Generate presigned URL for audio
    const getCommand = new GetObjectCommand({
      Bucket: AUDIO_BUCKET,
      Key: audioKey,
    });

    const audioUrl = await getSignedUrl(s3Client, getCommand, {
      expiresIn: AUDIO_URL_EXPIRATION,
    });

    // Calculate approximate duration (rough estimate: 150 words per minute)
    const wordCount = text.split(/\s+/).length;
    const estimatedDuration = (wordCount / 150) * 60;

    console.log('Audio generated successfully');

    const response: GenerateAudioResponse = {
      audioUrl,
      duration: Math.round(estimatedDuration),
      expiresIn: AUDIO_URL_EXPIRATION,
    };

    return successResponse(response);
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error, context.requestId);
    }

    console.error('Audio generation error:', error);
    const audioError = new AppError(
      ErrorCodes.AUDIO_FAILED,
      500,
      ErrorMessages[ErrorCodes.AUDIO_FAILED]
    );
    return errorResponse(audioError, context.requestId);
  }
};

async function streamToBuffer(stream: any): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
