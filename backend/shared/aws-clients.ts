import { S3Client } from '@aws-sdk/client-s3';
import { TextractClient } from '@aws-sdk/client-textract';
import { BedrockRuntimeClient } from '@aws-sdk/client-bedrock-runtime';
import { PollyClient } from '@aws-sdk/client-polly';

const region = process.env.REGION || 'us-east-1';

// S3 Client
export const s3Client = new S3Client({
  region,
});

// Textract Client
export const textractClient = new TextractClient({
  region,
});

// Bedrock Runtime Client
export const bedrockClient = new BedrockRuntimeClient({
  region,
});

// Polly Client
export const pollyClient = new PollyClient({
  region,
});
