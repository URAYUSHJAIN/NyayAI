# Design Document

## 1. Product Overview

NyayAI is a serverless web application that democratizes legal document understanding through AI-powered text extraction, simplification, translation, and vocalization. Built on AWS infrastructure, it processes legal documents (PDF/images) and delivers accessible explanations with highlighted deadlines and action items.

**Target Users:** Indian citizens without legal expertise who need to understand legal documents
**Primary Use Case:** Upload a legal notice, contract, or court document and receive a simplified explanation in English or Hindi with audio support
**Technical Stack:** React + TypeScript frontend, AWS Lambda backend, Bun package manager, TailwindCSS styling

## 2. Architecture Overview

### 2.1 High-Level Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────────┐
│   Browser   │────────▶│  CloudFront  │────────▶│   S3 (Static)   │
│  (React)    │         │  + API GW    │         │   Web Hosting   │
└─────────────┘         └──────────────┘         └─────────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │  API Gateway │
                        │   (REST)     │
                        └──────────────┘
                               │
                ┌──────────────┼──────────────┐
                ▼              ▼              ▼
         ┌───────────┐  ┌───────────┐  ┌───────────┐
         │  Lambda   │  │  Lambda   │  │  Lambda   │
         │  Upload   │  │  Process  │  │  Translate│
         └───────────┘  └───────────┘  └───────────┘
                │              │              │
                ▼              ▼              ▼
         ┌───────────┐  ┌───────────┐  ┌───────────┐
         │  S3       │  │ Textract  │  │  Bedrock  │
         │  Bucket   │  │           │  │           │
         └───────────┘  └───────────┘  └───────────┘
                               │
                               ▼
                        ┌───────────┐
                        │   Polly   │
                        └───────────┘
```


### 2.2 Architecture Principles

- **Serverless-First:** All compute via Lambda, no EC2 instances
- **Event-Driven:** Asynchronous processing where possible
- **Stateless:** No server-side session management
- **Separation of Concerns:** Clear boundaries between frontend, API, and services
- **Cost-Optimized:** Stay within AWS Free Tier limits
- **Security by Default:** Encryption at rest and in transit

### 2.3 Data Flow

1. User uploads document → Frontend generates presigned S3 URL via API
2. Frontend uploads directly to S3 using presigned URL
3. Frontend calls `/process` endpoint with S3 key
4. Lambda invokes Textract → extracts text
5. Lambda invokes Bedrock → generates simplified explanation + extracts deadlines/actions
6. Lambda returns structured response to frontend
7. User requests translation → Frontend calls `/translate` endpoint
8. Lambda invokes Bedrock for Hindi translation
9. User requests audio → Frontend calls `/audio` endpoint
10. Lambda invokes Polly → generates audio, stores in S3, returns URL

## 3. Components and Interfaces

### 3.1 Frontend Architecture

**Framework:** React 18+ with TypeScript
**Build Tool:** Vite (fast HMR, optimized builds)
**Package Manager:** Bun
**Styling:** TailwindCSS with custom design tokens

#### Component Structure

```
src/
├── components/
│   ├── upload/
│   │   ├── UploadZone.tsx          # Drag-drop upload area
│   │   ├── FilePreview.tsx         # Show selected file
│   │   └── UploadProgress.tsx      # Progress indicator
│   ├── results/
│   │   ├── ExplanationCard.tsx     # Main explanation display
│   │   ├── DeadlinesList.tsx       # Deadlines section
│   │   ├── ActionsList.tsx         # Action points section
│   │   ├── LanguageToggle.tsx      # EN/HI switcher
│   │   └── AudioPlayer.tsx         # Audio playback controls
│   ├── layout/
│   │   ├── Header.tsx              # App header
│   │   ├── Footer.tsx              # App footer
│   │   └── Container.tsx           # Content wrapper
│   └── common/
│       ├── Button.tsx              # Reusable button
│       ├── LoadingSpinner.tsx      # Loading states
│       ├── ErrorMessage.tsx        # Error display
│       └── Card.tsx                # Card container
├── hooks/
│   ├── useDocumentUpload.ts        # Upload logic
│   ├── useDocumentProcess.ts       # Processing logic
│   ├── useTranslation.ts           # Translation logic
│   └── useAudio.ts                 # Audio generation logic
├── services/
│   ├── api.ts                      # API client
│   └── storage.ts                  # Local storage utils
├── types/
│   ├── document.ts                 # Document types
│   ├── api.ts                      # API response types
│   └── ui.ts                       # UI state types
├── utils/
│   ├── validation.ts               # File validation
│   ├── formatting.ts               # Date/text formatting
│   └── constants.ts                # App constants
└── App.tsx                         # Root component
```


#### State Management

**Approach:** React Context + useReducer (no external state library needed for MVP)

```typescript
// Global state structure
interface AppState {
  document: {
    file: File | null;
    s3Key: string | null;
    uploadProgress: number;
    status: 'idle' | 'uploading' | 'processing' | 'complete' | 'error';
  };
  results: {
    originalText: string | null;
    explanation: string | null;
    translation: string | null;
    deadlines: Deadline[];
    actions: Action[];
    audioUrl: string | null;
  };
  ui: {
    language: 'en' | 'hi';
    isAudioPlaying: boolean;
    error: string | null;
  };
}
```

### 3.2 Backend Architecture

**Runtime:** Node.js 20.x on AWS Lambda
**Language:** TypeScript
**Framework:** Minimal (no Express, just Lambda handlers)

#### Lambda Functions

```
backend/
├── functions/
│   ├── upload/
│   │   ├── handler.ts              # Generate presigned URL
│   │   └── types.ts
│   ├── process/
│   │   ├── handler.ts              # Textract + Bedrock processing
│   │   ├── textract.ts             # Textract service wrapper
│   │   ├── bedrock.ts              # Bedrock service wrapper
│   │   ├── parser.ts               # Parse deadlines/actions
│   │   └── types.ts
│   ├── translate/
│   │   ├── handler.ts              # Hindi translation
│   │   └── types.ts
│   └── audio/
│       ├── handler.ts              # Polly audio generation
│       └── types.ts
├── shared/
│   ├── aws-clients.ts              # Shared AWS SDK clients
│   ├── errors.ts                   # Error handling utilities
│   ├── validation.ts               # Input validation
│   └── types.ts                    # Shared types
└── infrastructure/
    └── serverless.yml              # Serverless Framework config
```

### 3.3 API Contract

#### POST /api/upload/presigned

**Purpose:** Generate presigned S3 URL for direct upload

**Request:**
```json
{
  "fileName": "legal-notice.pdf",
  "fileType": "application/pdf",
  "fileSize": 2048576
}
```

**Response:**
```json
{
  "uploadUrl": "https://s3.amazonaws.com/...",
  "s3Key": "documents/uuid-v4/legal-notice.pdf",
  "expiresIn": 300
}
```

**Errors:**
- 400: Invalid file type or size
- 500: Failed to generate presigned URL


#### POST /api/process

**Purpose:** Extract text and generate simplified explanation

**Request:**
```json
{
  "s3Key": "documents/uuid-v4/legal-notice.pdf"
}
```

**Response:**
```json
{
  "documentId": "uuid-v4",
  "originalText": "Full extracted text...",
  "explanation": {
    "summary": "This is a legal notice regarding...",
    "sections": [
      {
        "title": "What This Document Is About",
        "content": "..."
      },
      {
        "title": "Your Rights",
        "content": "..."
      },
      {
        "title": "Your Obligations",
        "content": "..."
      }
    ]
  },
  "deadlines": [
    {
      "id": "dl-1",
      "date": "2026-03-15",
      "description": "Submit response to court",
      "urgency": "high"
    }
  ],
  "actions": [
    {
      "id": "act-1",
      "description": "Gather supporting documents",
      "priority": "high"
    }
  ]
}
```

**Errors:**
- 400: Invalid S3 key
- 404: Document not found
- 500: Processing failed

#### POST /api/translate

**Purpose:** Translate explanation to Hindi

**Request:**
```json
{
  "documentId": "uuid-v4",
  "text": "Explanation text to translate..."
}
```

**Response:**
```json
{
  "translatedText": "हिंदी में अनुवादित पाठ...",
  "language": "hi"
}
```

**Errors:**
- 400: Invalid request
- 500: Translation failed

#### POST /api/audio

**Purpose:** Generate audio from text

**Request:**
```json
{
  "text": "Text to convert to speech...",
  "language": "en"
}
```

**Response:**
```json
{
  "audioUrl": "https://s3.amazonaws.com/.../audio.mp3",
  "duration": 45.2,
  "expiresIn": 3600
}
```

**Errors:**
- 400: Invalid request
- 500: Audio generation failed


## 4. Data Models

### 4.1 Frontend Types

```typescript
// Document metadata
interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  s3Key: string;
  uploadedAt: Date;
  status: DocumentStatus;
}

type DocumentStatus = 
  | 'uploading' 
  | 'processing' 
  | 'complete' 
  | 'error';

// Processed results
interface ProcessedDocument {
  documentId: string;
  originalText: string;
  explanation: Explanation;
  deadlines: Deadline[];
  actions: Action[];
  translation?: Translation;
  audio?: Audio;
}

interface Explanation {
  summary: string;
  sections: ExplanationSection[];
}

interface ExplanationSection {
  title: string;
  content: string;
}

interface Deadline {
  id: string;
  date: string; // ISO 8601
  description: string;
  urgency: 'low' | 'medium' | 'high';
}

interface Action {
  id: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  completed?: boolean;
}

interface Translation {
  text: string;
  language: 'hi';
  translatedAt: Date;
}

interface Audio {
  url: string;
  duration: number;
  language: 'en' | 'hi';
  expiresAt: Date;
}
```

### 4.2 Backend Types

```typescript
// Lambda event types
interface UploadEvent {
  fileName: string;
  fileType: string;
  fileSize: number;
}

interface ProcessEvent {
  s3Key: string;
}

interface TranslateEvent {
  documentId: string;
  text: string;
}

interface AudioEvent {
  text: string;
  language: 'en' | 'hi';
}

// Service response types
interface TextractResult {
  text: string;
  confidence: number;
  blocks: TextractBlock[];
}

interface BedrockResult {
  explanation: string;
  rawResponse: string;
}

interface PollyResult {
  audioStream: Buffer;
  contentType: string;
}
```


## 5. Frontend Design System

### 5.1 Design Principles

- **Premium Feel:** Soft gradients, depth, subtle shadows
- **3D-Inspired:** Glassmorphism, layered cards, floating elements
- **Modern:** Clean typography, generous whitespace, smooth animations
- **Accessible:** WCAG 2.1 AA compliant, keyboard navigable
- **Responsive:** Mobile-first, fluid layouts

### 5.2 Color Palette

```typescript
// TailwindCSS custom colors
const colors = {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    500: '#0ea5e9',  // Main brand color
    600: '#0284c7',
    700: '#0369a1',
  },
  secondary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    500: '#a855f7',
    600: '#9333ea',
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
};
```

### 5.3 Typography

```typescript
// Font stack
const fonts = {
  sans: ['Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'monospace'],
};

// Type scale
const fontSize = {
  xs: '0.75rem',    // 12px
  sm: '0.875rem',   // 14px
  base: '1rem',     // 16px
  lg: '1.125rem',   // 18px
  xl: '1.25rem',    // 20px
  '2xl': '1.5rem',  // 24px
  '3xl': '1.875rem',// 30px
  '4xl': '2.25rem', // 36px
};
```

### 5.4 Component Patterns

#### Glassmorphism Card
```css
.glass-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border-radius: 16px;
}
```

#### Gradient Button
```css
.gradient-button {
  background: linear-gradient(135deg, #0ea5e9 0%, #a855f7 100%);
  box-shadow: 0 4px 15px rgba(14, 165, 233, 0.3);
  transition: all 0.3s ease;
}

.gradient-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(14, 165, 233, 0.4);
}
```

#### Floating Card
```css
.floating-card {
  transform: translateZ(0);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.floating-card:hover {
  transform: translateY(-4px) translateZ(0);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}
```

### 5.5 Animation Guidelines

- **Duration:** 200-300ms for micro-interactions, 400-600ms for transitions
- **Easing:** cubic-bezier(0.4, 0, 0.2, 1) for smooth, natural motion
- **Loading States:** Skeleton screens + subtle pulse animations
- **Page Transitions:** Fade + slight scale for depth


## 6. Backend Services

### 6.1 AWS Service Configuration

#### Amazon S3

**Buckets:**
- `nyayai-documents-{env}`: User-uploaded documents
- `nyayai-audio-{env}`: Generated audio files
- `nyayai-frontend-{env}`: Static website hosting

**Configuration:**
```yaml
DocumentsBucket:
  Type: AWS::S3::Bucket
  Properties:
    BucketName: nyayai-documents-${env}
    VersioningConfiguration:
      Status: Enabled
    LifecycleConfiguration:
      Rules:
        - Id: DeleteOldDocuments
          Status: Enabled
          ExpirationInDays: 7  # Auto-delete after 7 days
    PublicAccessBlockConfiguration:
      BlockPublicAcls: true
      BlockPublicPolicy: true
      IgnorePublicAcls: true
      RestrictPublicBuckets: true
    BucketEncryption:
      ServerSideEncryptionConfiguration:
        - ServerSideEncryptionByDefault:
            SSEAlgorithm: AES256
    CorsConfiguration:
      CorsRules:
        - AllowedOrigins: ['*']
          AllowedMethods: [PUT, POST]
          AllowedHeaders: ['*']
          MaxAge: 3000
```

#### Amazon Textract

**API:** `DetectDocumentText` for simple text extraction
**Configuration:**
- Synchronous processing for documents < 5 pages
- Asynchronous processing for larger documents (future enhancement)

**Usage Pattern:**
```typescript
const textractClient = new TextractClient({ region: 'us-east-1' });

const command = new DetectDocumentTextCommand({
  Document: {
    S3Object: {
      Bucket: bucketName,
      Name: s3Key,
    },
  },
});

const response = await textractClient.send(command);
```

#### Amazon Bedrock

**Model:** Claude 3 Haiku (cost-effective, fast)
**Use Cases:**
1. Simplification: Convert legal text to plain language
2. Translation: English to Hindi
3. Extraction: Identify deadlines and action items

**Prompt Templates:**

```typescript
// Simplification prompt
const simplificationPrompt = `
You are a legal expert helping non-lawyers understand legal documents.

Document text:
${extractedText}

Please provide:
1. A brief summary (2-3 sentences)
2. Detailed explanation in plain language organized into sections:
   - What This Document Is About
   - Your Rights
   - Your Obligations
   - Important Terms
3. List all deadlines with dates in ISO format (YYYY-MM-DD)
4. List all action items you must take

Format your response as JSON:
{
  "summary": "...",
  "sections": [{"title": "...", "content": "..."}],
  "deadlines": [{"date": "YYYY-MM-DD", "description": "..."}],
  "actions": [{"description": "...", "priority": "high|medium|low"}]
}
`;

// Translation prompt
const translationPrompt = `
Translate the following English text to Hindi. Maintain the structure and formatting.

English text:
${englishText}

Provide only the Hindi translation, no additional commentary.
`;
```

**Configuration:**
```typescript
const bedrockClient = new BedrockRuntimeClient({ region: 'us-east-1' });

const command = new InvokeModelCommand({
  modelId: 'anthropic.claude-3-haiku-20240307-v1:0',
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
```


#### Amazon Polly

**Voices:**
- English: Joanna (Neural, US English)
- Hindi: Aditi (Standard, Indian English with Hindi support)

**Configuration:**
```typescript
const pollyClient = new PollyClient({ region: 'us-east-1' });

const command = new SynthesizeSpeechCommand({
  Text: textToConvert,
  OutputFormat: 'mp3',
  VoiceId: language === 'hi' ? 'Aditi' : 'Joanna',
  Engine: 'neural', // Better quality
  TextType: 'text',
  SampleRate: '24000',
});

const response = await pollyClient.send(command);
```

**Audio Storage:**
- Generate audio → Upload to S3 → Return presigned URL
- Presigned URL expires in 1 hour
- Audio files auto-delete after 24 hours (S3 lifecycle policy)

#### API Gateway

**Type:** REST API
**Configuration:**
- CORS enabled for frontend domain
- Request validation enabled
- Rate limiting: 100 requests per minute per IP
- API key not required for MVP (add in production)

**Endpoints:**
```yaml
/api/upload/presigned:
  POST:
    integration: Lambda (upload function)
    timeout: 29s
    
/api/process:
  POST:
    integration: Lambda (process function)
    timeout: 29s
    
/api/translate:
  POST:
    integration: Lambda (translate function)
    timeout: 29s
    
/api/audio:
  POST:
    integration: Lambda (audio function)
    timeout: 29s
```

#### AWS Lambda

**Runtime:** Node.js 20.x
**Memory Allocation:**
- Upload function: 256 MB
- Process function: 1024 MB (Textract + Bedrock calls)
- Translate function: 512 MB
- Audio function: 512 MB

**Environment Variables:**
```yaml
DOCUMENTS_BUCKET: nyayai-documents-${env}
AUDIO_BUCKET: nyayai-audio-${env}
REGION: us-east-1
LOG_LEVEL: info
```

**IAM Permissions:**
```yaml
- Effect: Allow
  Action:
    - s3:GetObject
    - s3:PutObject
    - s3:DeleteObject
  Resource:
    - arn:aws:s3:::nyayai-documents-${env}/*
    - arn:aws:s3:::nyayai-audio-${env}/*

- Effect: Allow
  Action:
    - textract:DetectDocumentText
  Resource: '*'

- Effect: Allow
  Action:
    - bedrock:InvokeModel
  Resource:
    - arn:aws:bedrock:*::foundation-model/anthropic.claude-3-haiku-*

- Effect: Allow
  Action:
    - polly:SynthesizeSpeech
  Resource: '*'

- Effect: Allow
  Action:
    - logs:CreateLogGroup
    - logs:CreateLogStream
    - logs:PutLogEvents
  Resource: arn:aws:logs:*:*:*
```


### 6.2 Service Integration Flow

#### Document Processing Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API Gateway
    participant Lambda
    participant S3
    participant Textract
    participant Bedrock

    User->>Frontend: Upload document
    Frontend->>API Gateway: POST /api/upload/presigned
    API Gateway->>Lambda: Invoke upload function
    Lambda->>S3: Generate presigned URL
    Lambda-->>Frontend: Return presigned URL + S3 key
    Frontend->>S3: Upload file directly
    S3-->>Frontend: Upload complete
    
    Frontend->>API Gateway: POST /api/process {s3Key}
    API Gateway->>Lambda: Invoke process function
    Lambda->>S3: Get document
    Lambda->>Textract: DetectDocumentText
    Textract-->>Lambda: Extracted text
    Lambda->>Bedrock: InvokeModel (simplify + extract)
    Bedrock-->>Lambda: Structured response
    Lambda-->>Frontend: Return results
    Frontend->>User: Display explanation
```

#### Translation Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API Gateway
    participant Lambda
    participant Bedrock

    User->>Frontend: Click "Translate to Hindi"
    Frontend->>API Gateway: POST /api/translate
    API Gateway->>Lambda: Invoke translate function
    Lambda->>Bedrock: InvokeModel (translate)
    Bedrock-->>Lambda: Hindi translation
    Lambda-->>Frontend: Return translation
    Frontend->>User: Display Hindi text
```

#### Audio Generation Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API Gateway
    participant Lambda
    participant Polly
    participant S3

    User->>Frontend: Click "Listen"
    Frontend->>API Gateway: POST /api/audio
    API Gateway->>Lambda: Invoke audio function
    Lambda->>Polly: SynthesizeSpeech
    Polly-->>Lambda: Audio stream
    Lambda->>S3: Upload audio file
    Lambda->>S3: Generate presigned URL
    Lambda-->>Frontend: Return audio URL
    Frontend->>User: Play audio
```


## 7. Error Handling

### 7.1 Error Categories

**Client Errors (4xx):**
- 400 Bad Request: Invalid input, file type, or size
- 404 Not Found: Document not found in S3
- 413 Payload Too Large: File exceeds size limit
- 429 Too Many Requests: Rate limit exceeded

**Server Errors (5xx):**
- 500 Internal Server Error: Unexpected error
- 502 Bad Gateway: AWS service unavailable
- 503 Service Unavailable: Temporary service issue
- 504 Gateway Timeout: Request timeout

### 7.2 Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    requestId: string;
  };
}

// Example
{
  "error": {
    "code": "INVALID_FILE_TYPE",
    "message": "Only PDF and image files are supported",
    "details": {
      "allowedTypes": ["application/pdf", "image/jpeg", "image/png"],
      "receivedType": "application/msword"
    },
    "requestId": "abc-123-def"
  }
}
```

### 7.3 Frontend Error Handling

```typescript
// Error handling hook
const useErrorHandler = () => {
  const [error, setError] = useState<AppError | null>(null);

  const handleError = (error: unknown) => {
    if (error instanceof ApiError) {
      setError({
        type: 'api',
        message: getUserFriendlyMessage(error.code),
        recoverable: isRecoverable(error.code),
      });
    } else if (error instanceof NetworkError) {
      setError({
        type: 'network',
        message: 'Connection lost. Please check your internet.',
        recoverable: true,
      });
    } else {
      setError({
        type: 'unknown',
        message: 'Something went wrong. Please try again.',
        recoverable: true,
      });
    }
  };

  const clearError = () => setError(null);

  return { error, handleError, clearError };
};

// User-friendly error messages
const errorMessages: Record<string, string> = {
  INVALID_FILE_TYPE: 'Please upload a PDF or image file',
  FILE_TOO_LARGE: 'File size must be under 10MB',
  DOCUMENT_NOT_FOUND: 'Document not found. Please upload again',
  TEXTRACT_FAILED: 'Could not extract text. Please try a clearer image',
  BEDROCK_FAILED: 'Could not generate explanation. Please try again',
  TRANSLATION_FAILED: 'Translation unavailable. English version is still available',
  AUDIO_FAILED: 'Audio generation failed. Text version is still available',
};
```

### 7.4 Backend Error Handling

```typescript
// Lambda error wrapper
class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// Error handler middleware
const errorHandler = (error: unknown): APIGatewayProxyResult => {
  console.error('Error:', error);

  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
          requestId: context.requestId,
        },
      }),
    };
  }

  // Unknown error
  return {
    statusCode: 500,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
        requestId: context.requestId,
      },
    }),
  };
};

// Usage in Lambda handler
export const handler = async (event, context) => {
  try {
    // Handler logic
    return successResponse(data);
  } catch (error) {
    return errorHandler(error);
  }
};
```

### 7.5 Retry Strategy

**Frontend Retry Logic:**
- Network errors: Automatic retry with exponential backoff (3 attempts)
- 5xx errors: Manual retry button
- 4xx errors: No retry, show error message

**Backend Retry Logic:**
- AWS SDK automatic retries enabled (default: 3 attempts)
- Exponential backoff with jitter
- Circuit breaker pattern for repeated failures (future enhancement)


## 8. Testing Strategy

### 8.1 Frontend Testing

**Unit Tests (Vitest):**
- Component rendering
- Hook logic
- Utility functions
- State management

**Integration Tests:**
- API client interactions
- File upload flow
- Error handling

**E2E Tests (Playwright - Optional for MVP):**
- Complete user journey
- Cross-browser compatibility

**Test Coverage Target:** 70% for MVP

```typescript
// Example component test
describe('UploadZone', () => {
  it('should accept valid file types', () => {
    const { getByTestId } = render(<UploadZone />);
    const input = getByTestId('file-input');
    
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [file] } });
    
    expect(getByTestId('file-preview')).toBeInTheDocument();
  });

  it('should reject invalid file types', () => {
    const { getByTestId } = render(<UploadZone />);
    const input = getByTestId('file-input');
    
    const file = new File(['content'], 'test.doc', { type: 'application/msword' });
    fireEvent.change(input, { target: { files: [file] } });
    
    expect(getByTestId('error-message')).toHaveTextContent('Invalid file type');
  });
});
```

### 8.2 Backend Testing

**Unit Tests (Jest):**
- Lambda handler logic
- Service wrappers (Textract, Bedrock, Polly)
- Validation functions
- Error handling

**Integration Tests:**
- AWS service mocking (aws-sdk-client-mock)
- End-to-end Lambda invocation
- S3 operations

**Test Coverage Target:** 80% for MVP

```typescript
// Example Lambda test
describe('Process Handler', () => {
  beforeEach(() => {
    mockTextractClient.reset();
    mockBedrockClient.reset();
  });

  it('should process document successfully', async () => {
    mockTextractClient.on(DetectDocumentTextCommand).resolves({
      Blocks: [{ Text: 'Legal document text' }],
    });

    mockBedrockClient.on(InvokeModelCommand).resolves({
      body: JSON.stringify({
        content: [{ text: JSON.stringify(mockExplanation) }],
      }),
    });

    const event = {
      body: JSON.stringify({ s3Key: 'test-doc.pdf' }),
    };

    const result = await handler(event, mockContext);
    
    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toHaveProperty('explanation');
  });

  it('should handle Textract errors', async () => {
    mockTextractClient.on(DetectDocumentTextCommand).rejects(
      new Error('Textract error')
    );

    const event = {
      body: JSON.stringify({ s3Key: 'test-doc.pdf' }),
    };

    const result = await handler(event, mockContext);
    
    expect(result.statusCode).toBe(500);
    expect(JSON.parse(result.body).error.code).toBe('TEXTRACT_FAILED');
  });
});
```

### 8.3 Manual Testing Checklist

**Upload Flow:**
- [ ] Upload PDF document
- [ ] Upload JPEG image
- [ ] Upload PNG image
- [ ] Reject invalid file type
- [ ] Reject file over 10MB
- [ ] Show upload progress
- [ ] Handle upload failure

**Processing Flow:**
- [ ] Extract text from PDF
- [ ] Extract text from image
- [ ] Generate explanation
- [ ] Display deadlines
- [ ] Display action items
- [ ] Handle processing errors

**Translation Flow:**
- [ ] Translate to Hindi
- [ ] Toggle between languages
- [ ] Handle translation errors

**Audio Flow:**
- [ ] Generate English audio
- [ ] Generate Hindi audio
- [ ] Play/pause controls
- [ ] Handle audio errors

**Responsive Design:**
- [ ] Mobile (320px - 767px)
- [ ] Tablet (768px - 1023px)
- [ ] Desktop (1024px+)

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatibility
- [ ] Focus indicators
- [ ] ARIA labels


## 9. Responsible AI & Data Privacy

### 9.1 Responsible AI Practices

**Transparency:**
- Clear disclosure that AI is used for explanation generation
- Disclaimer that output should not replace professional legal advice
- Show confidence indicators where applicable

**Accuracy:**
- Use Claude 3 Haiku with temperature 0.3 for consistent, factual output
- Validate extracted dates and deadlines
- Provide original text alongside explanation for verification

**Bias Mitigation:**
- Test with diverse legal document types
- Monitor for language bias in translations
- Ensure Hindi translations maintain legal accuracy

**User Control:**
- Users can view original text at any time
- Users can delete their documents
- Users control when translation/audio is generated

### 9.2 Data Privacy

**Data Minimization:**
- No user accounts or authentication (MVP)
- No tracking or analytics beyond basic CloudWatch metrics
- Documents auto-delete after 7 days

**Data Security:**
- HTTPS for all communications
- S3 server-side encryption (AES-256)
- Presigned URLs with short expiration (5 minutes for upload, 1 hour for audio)
- No document content in application logs

**Data Processing:**
- Documents processed in AWS region (us-east-1)
- No data shared with third parties
- AWS services used comply with data protection standards

**User Rights:**
- Clear privacy notice on landing page
- Option to delete document immediately after processing
- No persistent storage of user data

### 9.3 Content Moderation

**Input Validation:**
- File type and size validation
- Reject executable files
- Scan for malicious content (future enhancement)

**Output Filtering:**
- Monitor Bedrock responses for inappropriate content
- Log anomalies for review
- Implement content filtering if needed

### 9.4 Compliance Considerations

**AWS Compliance:**
- Use AWS services that comply with SOC 2, ISO 27001
- Enable CloudTrail for audit logging (production)
- Regular security reviews

**Legal Disclaimer:**
```
NyayAI provides AI-generated explanations of legal documents for 
informational purposes only. This is not legal advice. For legal 
matters, please consult a qualified attorney. We do not guarantee 
the accuracy or completeness of AI-generated content.
```


## 10. Performance Optimization

### 10.1 Frontend Optimization

**Bundle Size:**
- Code splitting by route
- Lazy load components
- Tree-shaking unused code
- Target: < 200KB initial bundle (gzipped)

**Asset Optimization:**
- Compress images (WebP format)
- Use SVG for icons
- Inline critical CSS
- Defer non-critical JavaScript

**Caching Strategy:**
```typescript
// Service Worker for offline support (future)
// Cache static assets
// Cache API responses with TTL
```

**Loading Performance:**
- Skeleton screens during data fetch
- Progressive image loading
- Prefetch critical resources
- Target: < 3s load on 3G

### 10.2 Backend Optimization

**Lambda Cold Start Mitigation:**
- Minimize dependencies
- Use Lambda layers for shared code
- Keep functions small and focused
- Provisioned concurrency for critical functions (if needed)

**AWS Service Optimization:**
- Use Textract synchronous API for small documents
- Batch Polly requests if multiple audio files needed
- Cache Bedrock responses for identical inputs (future)

**Database (Future Enhancement):**
- DynamoDB for document metadata
- Single-table design
- On-demand billing mode

### 10.3 Cost Optimization

**AWS Free Tier Limits:**
- Lambda: 1M requests/month, 400,000 GB-seconds compute
- S3: 5GB storage, 20,000 GET requests, 2,000 PUT requests
- Textract: 1,000 pages/month
- Bedrock: Pay per token (no free tier, but Haiku is cheapest)
- Polly: 5M characters/month
- API Gateway: 1M requests/month

**Cost Monitoring:**
- Set up billing alerts
- Monitor usage in CloudWatch
- Implement request throttling
- Auto-delete old files

**Estimated Monthly Cost (1000 users):**
- Lambda: Free tier
- S3: ~$1
- Textract: ~$5 (1000 documents)
- Bedrock: ~$10 (Claude Haiku)
- Polly: Free tier
- API Gateway: Free tier
- **Total: ~$16/month**


## 11. Deployment Strategy

### 11.1 Infrastructure as Code

**Tool:** Serverless Framework or AWS SAM
**Configuration:** serverless.yml

```yaml
service: nyayai-mvp

provider:
  name: aws
  runtime: nodejs20.x
  region: us-east-1
  stage: ${opt:stage, 'dev'}
  environment:
    DOCUMENTS_BUCKET: ${self:custom.documentsBucket}
    AUDIO_BUCKET: ${self:custom.audioBucket}
    REGION: ${self:provider.region}
  iam:
    role:
      statements:
        - Effect: Allow
          Action:
            - s3:GetObject
            - s3:PutObject
            - s3:DeleteObject
          Resource:
            - arn:aws:s3:::${self:custom.documentsBucket}/*
            - arn:aws:s3:::${self:custom.audioBucket}/*
        - Effect: Allow
          Action:
            - textract:DetectDocumentText
          Resource: '*'
        - Effect: Allow
          Action:
            - bedrock:InvokeModel
          Resource: 'arn:aws:bedrock:*::foundation-model/anthropic.claude-3-haiku-*'
        - Effect: Allow
          Action:
            - polly:SynthesizeSpeech
          Resource: '*'

functions:
  upload:
    handler: functions/upload/handler.handler
    memorySize: 256
    timeout: 30
    events:
      - http:
          path: api/upload/presigned
          method: post
          cors: true

  process:
    handler: functions/process/handler.handler
    memorySize: 1024
    timeout: 300
    events:
      - http:
          path: api/process
          method: post
          cors: true

  translate:
    handler: functions/translate/handler.handler
    memorySize: 512
    timeout: 60
    events:
      - http:
          path: api/translate
          method: post
          cors: true

  audio:
    handler: functions/audio/handler.handler
    memorySize: 512
    timeout: 60
    events:
      - http:
          path: api/audio
          method: post
          cors: true

resources:
  Resources:
    DocumentsBucket:
      Type: AWS::S3::Bucket
      Properties:
        BucketName: ${self:custom.documentsBucket}
        LifecycleConfiguration:
          Rules:
            - Id: DeleteOldDocuments
              Status: Enabled
              ExpirationInDays: 7
        PublicAccessBlockConfiguration:
          BlockPublicAcls: true
          BlockPublicPolicy: true
        BucketEncryption:
          ServerSideEncryptionConfiguration:
            - ServerSideEncryptionByDefault:
                SSEAlgorithm: AES256

    AudioBucket:
      Type: AWS::S3::Bucket
      Properties:
        BucketName: ${self:custom.audioBucket}
        LifecycleConfiguration:
          Rules:
            - Id: DeleteOldAudio
              Status: Enabled
              ExpirationInDays: 1
        PublicAccessBlockConfiguration:
          BlockPublicAcls: true
          BlockPublicPolicy: true
        BucketEncryption:
          ServerSideEncryptionConfiguration:
            - ServerSideEncryptionByDefault:
                SSEAlgorithm: AES256

custom:
  documentsBucket: nyayai-documents-${self:provider.stage}
  audioBucket: nyayai-audio-${self:provider.stage}
```

### 11.2 CI/CD Pipeline

**Tool:** GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy NyayAI

on:
  push:
    branches: [main, develop]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: cd backend && npm install
      
      - name: Run tests
        run: cd backend && npm test
      
      - name: Deploy to AWS
        run: cd backend && npx serverless deploy --stage ${{ github.ref == 'refs/heads/main' && 'prod' || 'dev' }}
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}

  deploy-frontend:
    runs-on: ubuntu-latest
    needs: deploy-backend
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Bun
        uses: oven-sh/setup-bun@v1
      
      - name: Install dependencies
        run: cd frontend && bun install
      
      - name: Run tests
        run: cd frontend && bun test
      
      - name: Build
        run: cd frontend && bun run build
        env:
          VITE_API_URL: ${{ secrets.API_URL }}
      
      - name: Deploy to S3
        run: aws s3 sync frontend/dist s3://nyayai-frontend-${{ github.ref == 'refs/heads/main' && 'prod' || 'dev' }} --delete
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

### 11.3 Environment Management

**Environments:**
- Development (dev): For testing
- Production (prod): For competition submission

**Environment Variables:**
```bash
# Frontend (.env.development)
VITE_API_URL=https://dev-api.nyayai.com

# Frontend (.env.production)
VITE_API_URL=https://api.nyayai.com

# Backend (managed by Serverless Framework)
# Set via serverless.yml environment section
```

### 11.4 Monitoring & Logging

**CloudWatch Logs:**
- Lambda function logs
- API Gateway access logs
- Error tracking

**CloudWatch Metrics:**
- Lambda invocations, duration, errors
- API Gateway requests, latency, 4xx/5xx errors
- Custom metrics: Document processing success rate

**Alarms:**
- Lambda error rate > 5%
- API Gateway 5xx rate > 1%
- Estimated charges > $20/month


## 12. Project Structure

### 12.1 Repository Structure

```
nyayai/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── upload/
│   │   │   │   ├── UploadZone.tsx
│   │   │   │   ├── FilePreview.tsx
│   │   │   │   └── UploadProgress.tsx
│   │   │   ├── results/
│   │   │   │   ├── ExplanationCard.tsx
│   │   │   │   ├── DeadlinesList.tsx
│   │   │   │   ├── ActionsList.tsx
│   │   │   │   ├── LanguageToggle.tsx
│   │   │   │   └── AudioPlayer.tsx
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   └── Container.tsx
│   │   │   └── common/
│   │   │       ├── Button.tsx
│   │   │       ├── LoadingSpinner.tsx
│   │   │       ├── ErrorMessage.tsx
│   │   │       └── Card.tsx
│   │   ├── hooks/
│   │   │   ├── useDocumentUpload.ts
│   │   │   ├── useDocumentProcess.ts
│   │   │   ├── useTranslation.ts
│   │   │   ├── useAudio.ts
│   │   │   └── useErrorHandler.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── storage.ts
│   │   ├── types/
│   │   │   ├── document.ts
│   │   │   ├── api.ts
│   │   │   └── ui.ts
│   │   ├── utils/
│   │   │   ├── validation.ts
│   │   │   ├── formatting.ts
│   │   │   └── constants.ts
│   │   ├── context/
│   │   │   └── AppContext.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── public/
│   │   └── assets/
│   ├── tests/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── utils/
│   ├── .env.development
│   ├── .env.production
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   ├── functions/
│   │   ├── upload/
│   │   │   ├── handler.ts
│   │   │   └── types.ts
│   │   ├── process/
│   │   │   ├── handler.ts
│   │   │   ├── textract.ts
│   │   │   ├── bedrock.ts
│   │   │   ├── parser.ts
│   │   │   └── types.ts
│   │   ├── translate/
│   │   │   ├── handler.ts
│   │   │   └── types.ts
│   │   └── audio/
│   │       ├── handler.ts
│   │       └── types.ts
│   ├── shared/
│   │   ├── aws-clients.ts
│   │   ├── errors.ts
│   │   ├── validation.ts
│   │   ├── response.ts
│   │   └── types.ts
│   ├── tests/
│   │   ├── upload.test.ts
│   │   ├── process.test.ts
│   │   ├── translate.test.ts
│   │   └── audio.test.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── serverless.yml
│   └── jest.config.js
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── docs/
│   ├── API.md
│   ├── DEPLOYMENT.md
│   └── ARCHITECTURE.md
│
├── .gitignore
├── README.md
└── LICENSE
```

### 12.2 Key Configuration Files

#### frontend/package.json
```json
{
  "name": "nyayai-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "lint": "eslint src --ext ts,tsx"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

#### frontend/tailwind.config.js
```javascript
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        secondary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          500: '#a855f7',
          600: '#9333ea',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
```

#### backend/package.json
```json
{
  "name": "nyayai-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "test": "jest",
    "deploy:dev": "serverless deploy --stage dev",
    "deploy:prod": "serverless deploy --stage prod",
    "logs": "serverless logs -f process --tail"
  },
  "dependencies": {
    "@aws-sdk/client-s3": "^3.490.0",
    "@aws-sdk/client-textract": "^3.490.0",
    "@aws-sdk/client-bedrock-runtime": "^3.490.0",
    "@aws-sdk/client-polly": "^3.490.0",
    "@aws-sdk/s3-request-presigner": "^3.490.0"
  },
  "devDependencies": {
    "@types/aws-lambda": "^8.10.130",
    "@types/jest": "^29.5.0",
    "@types/node": "^20.10.0",
    "aws-sdk-client-mock": "^3.0.0",
    "jest": "^29.7.0",
    "serverless": "^3.38.0",
    "serverless-offline": "^13.3.0",
    "ts-jest": "^29.1.0",
    "typescript": "^5.3.0"
  }
}
```


## 13. Security Considerations

### 13.1 Frontend Security

**Input Validation:**
- Client-side file type and size validation
- Sanitize user inputs
- Prevent XSS attacks

**API Security:**
- HTTPS only
- CORS properly configured
- No sensitive data in localStorage
- API keys in environment variables (not committed)

**Content Security Policy:**
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline'; 
               img-src 'self' data: https:; 
               connect-src 'self' https://*.amazonaws.com;">
```

### 13.2 Backend Security

**Lambda Security:**
- Least privilege IAM roles
- No hardcoded credentials
- Environment variables for configuration
- Input validation on all endpoints

**S3 Security:**
- Block public access
- Server-side encryption
- Presigned URLs with short expiration
- Bucket policies restricting access

**API Gateway Security:**
- Rate limiting (100 req/min per IP)
- Request validation
- CloudWatch logging enabled
- API keys for production (future)

**Secrets Management:**
- AWS Systems Manager Parameter Store for sensitive config
- No secrets in code or logs
- Rotate credentials regularly

### 13.3 Data Security

**In Transit:**
- TLS 1.2+ for all communications
- HTTPS enforced
- Presigned URLs use HTTPS

**At Rest:**
- S3 server-side encryption (AES-256)
- No plaintext sensitive data in logs
- Automatic deletion of old files

**Processing:**
- No PII logged
- Minimal data retention
- Secure AWS service communication


## 14. Accessibility

### 14.1 WCAG 2.1 AA Compliance

**Perceivable:**
- Text alternatives for non-text content
- Color contrast ratio ≥ 4.5:1 for normal text
- Responsive text sizing
- Audio controls for Polly output

**Operable:**
- Keyboard navigation for all interactive elements
- Focus indicators visible
- No keyboard traps
- Skip navigation links

**Understandable:**
- Clear error messages
- Consistent navigation
- Input assistance and validation
- Language attribute set (lang="en" or lang="hi")

**Robust:**
- Valid HTML5
- ARIA labels where needed
- Compatible with assistive technologies

### 14.2 Implementation

```typescript
// Example accessible button
<button
  type="button"
  onClick={handleUpload}
  aria-label="Upload legal document"
  className="focus:outline-none focus:ring-2 focus:ring-primary-500"
>
  Upload Document
</button>

// Example accessible form
<form onSubmit={handleSubmit} aria-labelledby="upload-heading">
  <h2 id="upload-heading">Upload Your Document</h2>
  <input
    type="file"
    id="file-input"
    accept=".pdf,.jpg,.jpeg,.png"
    aria-describedby="file-help"
    onChange={handleFileChange}
  />
  <p id="file-help" className="text-sm text-gray-600">
    Accepted formats: PDF, JPEG, PNG. Max size: 10MB
  </p>
</form>

// Example loading state
<div role="status" aria-live="polite">
  {isProcessing && <p>Processing your document...</p>}
</div>
```

### 14.3 Testing

- Lighthouse accessibility audit (score ≥ 90)
- Keyboard-only navigation testing
- Screen reader testing (NVDA/JAWS)
- Color contrast validation


## 15. Milestone Breakdown

### Phase 1: Foundation (Week 1)

**Backend Setup:**
- [ ] Initialize backend project with Serverless Framework
- [ ] Configure AWS credentials and region
- [ ] Set up S3 buckets (documents, audio)
- [ ] Create IAM roles and policies
- [ ] Implement upload Lambda (presigned URL generation)
- [ ] Deploy and test upload endpoint

**Frontend Setup:**
- [ ] Initialize React + TypeScript project with Vite
- [ ] Configure Bun package manager
- [ ] Set up TailwindCSS with custom design tokens
- [ ] Create project structure (components, hooks, services)
- [ ] Implement basic layout (Header, Footer, Container)
- [ ] Set up routing (if needed)

**Deliverable:** Basic infrastructure deployed, frontend skeleton ready

### Phase 2: Core Processing (Week 2)

**Backend:**
- [ ] Implement process Lambda (Textract integration)
- [ ] Implement Bedrock integration for simplification
- [ ] Create parser for deadlines and actions
- [ ] Add error handling and logging
- [ ] Write unit tests for process function
- [ ] Deploy and test process endpoint

**Frontend:**
- [ ] Implement UploadZone component with drag-drop
- [ ] Create file validation logic
- [ ] Implement upload progress indicator
- [ ] Create API client service
- [ ] Implement useDocumentUpload hook
- [ ] Test upload flow end-to-end

**Deliverable:** Document upload and text extraction working

### Phase 3: Explanation Display (Week 3)

**Backend:**
- [ ] Refine Bedrock prompts for better output
- [ ] Implement structured response parsing
- [ ] Add deadline urgency calculation
- [ ] Add action priority logic
- [ ] Write integration tests

**Frontend:**
- [ ] Implement ExplanationCard component
- [ ] Create DeadlinesList component with urgency indicators
- [ ] Create ActionsList component
- [ ] Implement useDocumentProcess hook
- [ ] Add loading states and error handling
- [ ] Style components with glassmorphism effects

**Deliverable:** Full document processing and explanation display

### Phase 4: Translation & Audio (Week 4)

**Backend:**
- [ ] Implement translate Lambda (Bedrock Hindi translation)
- [ ] Implement audio Lambda (Polly integration)
- [ ] Configure Hindi voice (Aditi)
- [ ] Configure English voice (Joanna)
- [ ] Handle audio file storage in S3
- [ ] Generate presigned URLs for audio
- [ ] Write tests for translation and audio

**Frontend:**
- [ ] Implement LanguageToggle component
- [ ] Create AudioPlayer component with controls
- [ ] Implement useTranslation hook
- [ ] Implement useAudio hook
- [ ] Add smooth transitions between languages
- [ ] Test audio playback on different devices

**Deliverable:** Translation and audio features complete

### Phase 5: Polish & Testing (Week 5)

**Frontend:**
- [ ] Implement responsive design (mobile, tablet, desktop)
- [ ] Add animations and transitions
- [ ] Optimize bundle size (code splitting)
- [ ] Implement error boundaries
- [ ] Add accessibility features (ARIA labels, keyboard nav)
- [ ] Write component tests
- [ ] Conduct manual testing

**Backend:**
- [ ] Optimize Lambda memory allocation
- [ ] Add CloudWatch alarms
- [ ] Implement rate limiting
- [ ] Add request logging
- [ ] Performance testing
- [ ] Security audit

**Deliverable:** Production-ready application

### Phase 6: Deployment & Documentation (Week 6)

**Deployment:**
- [ ] Set up CI/CD pipeline (GitHub Actions)
- [ ] Deploy to production environment
- [ ] Configure custom domain (optional)
- [ ] Set up CloudFront distribution
- [ ] Configure SSL certificate
- [ ] Test production deployment

**Documentation:**
- [ ] Write README with setup instructions
- [ ] Document API endpoints
- [ ] Create architecture diagram
- [ ] Write deployment guide
- [ ] Add privacy policy and legal disclaimer
- [ ] Create demo video for competition

**Competition Submission:**
- [ ] Prepare submission materials
- [ ] Highlight social impact
- [ ] Document AWS services used
- [ ] Showcase responsible AI practices
- [ ] Submit to AWS 10,000 AIdeas competition

**Deliverable:** Deployed application, complete documentation, competition submission


## 16. Risk Mitigation

### 16.1 Technical Risks

**Risk: AWS Free Tier Exceeded**
- Mitigation: Implement usage monitoring, set billing alarms, rate limiting
- Fallback: Upgrade to paid tier or optimize usage

**Risk: Textract Accuracy Issues**
- Mitigation: Test with diverse document types, provide original text view
- Fallback: Manual text input option (future enhancement)

**Risk: Bedrock Output Quality**
- Mitigation: Refine prompts, use temperature 0.3, validate output
- Fallback: Show disclaimer, allow user feedback

**Risk: Lambda Cold Starts**
- Mitigation: Keep functions small, use Lambda layers
- Fallback: Provisioned concurrency for critical functions

**Risk: S3 Storage Costs**
- Mitigation: Auto-delete old files (7 days), lifecycle policies
- Fallback: Reduce retention period

### 16.2 User Experience Risks

**Risk: Slow Processing Times**
- Mitigation: Show progress indicators, set expectations
- Fallback: Implement async processing with notifications

**Risk: Poor Mobile Experience**
- Mitigation: Mobile-first design, responsive testing
- Fallback: Desktop-only version with mobile notice

**Risk: Translation Inaccuracy**
- Mitigation: Test with native speakers, show English alongside
- Fallback: English-only version

### 16.3 Competition Risks

**Risk: Similar Submissions**
- Mitigation: Focus on unique UX, responsible AI, social impact story
- Differentiation: Premium design, Hindi support, accessibility

**Risk: Technical Issues During Demo**
- Mitigation: Thorough testing, backup demo video, sample documents ready
- Fallback: Recorded demo video


## 17. Future Enhancements (Post-MVP)

### 17.1 Features

- User accounts and document history
- Support for more languages (Tamil, Telugu, Bengali)
- Document comparison feature
- Legal term glossary
- Email/SMS notifications for deadlines
- Mobile app (React Native)
- Batch document processing
- OCR for handwritten documents
- Integration with legal databases

### 17.2 Technical Improvements

- DynamoDB for metadata storage
- ElastiCache for response caching
- Step Functions for complex workflows
- EventBridge for event-driven architecture
- Cognito for authentication
- SQS for async processing queue
- CloudFront for global CDN
- WAF for advanced security

### 17.3 AI Enhancements

- Fine-tuned model for Indian legal documents
- Multi-document summarization
- Legal precedent matching
- Risk assessment scoring
- Automated form filling
- Contract clause extraction
- Sentiment analysis

### 17.4 Business Features

- Subscription tiers
- API for third-party integrations
- White-label solution for law firms
- Analytics dashboard
- Admin panel
- Usage reports
- Payment integration

---

## Conclusion

This design document provides a comprehensive blueprint for building NyayAI MVP. The architecture is serverless, scalable, and cost-effective, staying within AWS Free Tier limits while delivering a production-quality user experience.

Key design decisions:
- **Serverless architecture** for scalability and cost optimization
- **React + TypeScript** for type-safe, maintainable frontend
- **TailwindCSS** for modern, premium UI with glassmorphism
- **Claude 3 Haiku** for cost-effective, accurate AI processing
- **Direct S3 upload** for efficient file handling
- **Presigned URLs** for secure, temporary access
- **Comprehensive error handling** for robust user experience
- **Accessibility-first** approach for inclusive design
- **Privacy-focused** with minimal data retention

The phased milestone breakdown ensures incremental progress with clear deliverables at each stage. The application is designed to make a strong social impact by democratizing legal document understanding for Indian citizens.
