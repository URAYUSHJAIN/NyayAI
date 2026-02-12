# NyayAI - Legal Document Simplification (MADE BY KIRO FOR Built for AWS 10,000 AIdeas Competition (Social Impact Category))

NyayAI is a production-quality web application that democratizes access to legal information in India by making legal documents accessible to non-legal professionals through AI-powered text extraction, simplification, translation, and vocalization.

## 🌟 Features

- **📄 Document Upload**: Upload legal documents in PDF or image format (max 10MB)
- **🔍 Text Extraction**: Automatic OCR using Amazon Textract
- **🤖 AI Simplification**: Plain-language explanations via Amazon Bedrock (Claude 3 Haiku)
- **🌐 Hindi Translation**: Translate explanations to Hindi for wider accessibility
- **🔊 Text-to-Speech**: Audio narration using Amazon Polly (English & Hindi voices)
- **⏰ Smart Insights**: Automatically highlight deadlines and action items
- **♿ Accessible**: WCAG 2.1 AA compliant, keyboard navigable, screen reader friendly
- **📱 Responsive**: Works seamlessly on mobile, tablet, and desktop

## 🏗️ Tech Stack

### Frontend
- **React 18** + **TypeScript** - Type-safe component architecture
- **Vite** - Lightning-fast build tool
- **TailwindCSS** - Modern utility-first styling with custom design system
- **Bun** - Fast package manager
- **Glassmorphism UI** - Premium 3D-inspired design

### Backend
- **AWS Lambda** - Serverless compute (Node.js 20.x)
- **Amazon S3** - Secure document storage with encryption
- **Amazon Textract** - OCR for PDF and images
- **Amazon Bedrock** - Claude 3 Haiku for AI processing
- **Amazon Polly** - Neural text-to-speech
- **API Gateway** - RESTful API with CORS
- **Serverless Framework** - Infrastructure as Code

## 📁 Project Structure

```
nyayai/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API client
│   │   ├── types/           # TypeScript definitions
│   │   ├── utils/           # Utilities
│   │   └── context/         # Global state
│   └── public/              # Static assets
├── backend/                  # Serverless functions
│   ├── functions/           # Lambda handlers
│   │   ├── upload/          # Presigned URL generation
│   │   ├── process/         # Textract + Bedrock
│   │   ├── translate/       # Hindi translation
│   │   └── audio/           # Polly audio generation
│   └── shared/              # Shared utilities
├── docs/                     # Documentation
│   ├── AWS_SETUP.md         # AWS configuration guide
│   └── DEPLOYMENT.md        # Deployment instructions
└── .kiro/specs/             # Technical specifications
```

## 🚀 Quick Start

### Prerequisites

- **Node.js 20+**
- **Bun** (install: `curl -fsSL https://bun.sh/install | bash`)
- **AWS Account** with billing enabled
- **AWS CLI** configured

### 1. Clone Repository

```bash
git clone <repository-url>
cd nyayai
```

### 2. Start Backend (REQUIRED!)

**Open Terminal 1:**
```bash
cd backend
npm install
npm run local
```

**Keep this terminal running!** Backend must be running for uploads to work.

### 3. Start Frontend

**Open Terminal 2:**
```bash
cd frontend
bun install
bun run dev
```

### 4. Open Browser

Navigate to: `http://localhost:5173`

**✅ You should see the beautiful landing page!**

### ⚠️ Important Notes

- **Backend MUST be running** on `http://localhost:3000` for file uploads
- **Keep both terminals open** during development
- If you see "Connection Refused" error, the backend is not running
- See [START_BACKEND.md](START_BACKEND.md) for detailed backend setup

## 📚 Documentation

- **[AWS Setup Guide](docs/AWS_SETUP.md)** - Complete AWS configuration
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Step-by-step deployment
- **[Requirements](.kiro/specs/nyayai-mvp/requirements.md)** - Detailed requirements
- **[Design Document](.kiro/specs/nyayai-mvp/design.md)** - Architecture & design
- **[Implementation Tasks](.kiro/specs/nyayai-mvp/tasks.md)** - Development roadmap

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
bun test
```

## 💰 Cost Estimation

**AWS Free Tier Usage (1000 users/month):**
- Lambda: Free tier ✅
- S3: ~$1
- Textract: ~$5 (1000 documents)
- Bedrock: ~$10 (Claude Haiku)
- Polly: Free tier ✅
- API Gateway: Free tier ✅

**Total: ~$16/month**

## 🔒 Security Features

- ✅ HTTPS for all communications
- ✅ S3 server-side encryption (AES-256)
- ✅ Presigned URLs with short expiration
- ✅ No PII in logs
- ✅ Least privilege IAM roles
- ✅ Auto-delete old documents (7 days)
- ✅ Rate limiting on API Gateway

## ♿ Accessibility

- WCAG 2.1 AA compliant
- Keyboard navigation support
- Screen reader compatible
- ARIA labels throughout
- Focus indicators
- Color contrast ratios meet standards

## 🌍 Social Impact

NyayAI addresses the critical need for accessible legal information in India:
- **Language Barrier**: Hindi translation for 500M+ Hindi speakers
- **Legal Literacy**: Simplifies complex legal jargon
- **Accessibility**: Audio support for visually impaired users
- **Cost**: Free to use, no legal fees required
- **Empowerment**: Helps citizens understand their rights

## 🏆 AWS 10,000 AIdeas Competition

Built for the **Social Impact Category**

**Key Highlights:**
- Leverages 4 AWS AI services (Textract, Bedrock, Polly, + S3/Lambda)
- Production-ready serverless architecture
- Responsible AI practices
- Data privacy focused
- Scalable and cost-effective

## 🛠️ Development Commands

### Backend
```bash
npm run deploy:dev      # Deploy to dev
npm run deploy:prod     # Deploy to production
npm run logs            # View Lambda logs
npm run local           # Run locally with serverless-offline
npm test                # Run tests
```

### Frontend
```bash
bun run dev             # Start dev server
bun run build           # Build for production
bun run preview         # Preview production build
bun test                # Run tests
bun run lint            # Lint code
```

## 🐛 Troubleshooting

### Bedrock Access Denied
- Enable Claude 3 Haiku in Bedrock console
- Check IAM permissions include `bedrock:InvokeModel`

### CORS Errors
- Verify API Gateway CORS configuration
- Check frontend uses correct API URL

### Lambda Timeout
- Check CloudWatch logs for errors
- Increase timeout in serverless.yml if needed

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for more troubleshooting.

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

This is a competition project. For issues or suggestions, please open a GitHub issue.

## 📧 Contact

Built with ❤️ for accessible legal information in India

---

**Note**: This application provides AI-generated explanations for informational purposes only. This is not legal advice. For legal matters, please consult a qualified attorney.
by kiro 