# AWS Requirements Checklist

## ✅ Required AWS Services

### 1. Amazon Bedrock (AI/LLM)
**Purpose**: Generate simplified explanations and Hindi translations

**Setup Required**:
- ✅ Enable model access in AWS Console
- ✅ Request access to **Anthropic Claude 3 Haiku**
- ✅ Approval is instant (no waiting)

**Steps**:
1. Go to AWS Console → Amazon Bedrock
2. Click "Model access" in left sidebar
3. Click "Manage model access"
4. Find "Anthropic Claude 3 Haiku"
5. Check the box and click "Request model access"
6. Wait for "Access granted" status

**IAM Permission Needed**:
```json
{
  "Effect": "Allow",
  "Action": "bedrock:InvokeModel",
  "Resource": "arn:aws:bedrock:*::foundation-model/anthropic.claude-3-haiku-*"
}
```

**Cost**: ~$0.25 per 1M input tokens, ~$1.25 per 1M output tokens

---

### 2. Amazon Textract (OCR)
**Purpose**: Extract text from PDF and image documents

**Setup Required**:
- ✅ No special setup needed
- ✅ Available by default in us-east-1

**IAM Permission Needed**:
```json
{
  "Effect": "Allow",
  "Action": "textract:DetectDocumentText",
  "Resource": "*"
}
```

**Free Tier**: 1,000 pages/month for first 3 months
**Cost After**: $1.50 per 1,000 pages

---

### 3. Amazon Polly (Text-to-Speech)
**Purpose**: Generate audio narration in English and Hindi

**Setup Required**:
- ✅ No special setup needed
- ✅ Available by default

**Voices Used**:
- English: Joanna (Neural)
- Hindi: Aditi (Standard)

**IAM Permission Needed**:
```json
{
  "Effect": "Allow",
  "Action": "polly:SynthesizeSpeech",
  "Resource": "*"
}
```

**Free Tier**: 5 million characters/month for first 12 months
**Cost After**: $4 per 1M characters (Standard), $16 per 1M characters (Neural)

---

### 4. Amazon S3 (Storage)
**Purpose**: Store uploaded documents and generated audio files

**Buckets Created**:
- `nyayai-documents-{stage}` - User documents (7-day retention)
- `nyayai-audio-{stage}` - Generated audio (1-day retention)
- `nyayai-frontend-{stage}` - Static website hosting

**Setup Required**:
- ✅ Automatically created by Serverless Framework
- ✅ Encryption enabled (AES-256)
- ✅ Lifecycle policies configured

**IAM Permissions Needed**:
```json
{
  "Effect": "Allow",
  "Action": [
    "s3:GetObject",
    "s3:PutObject",
    "s3:DeleteObject"
  ],
  "Resource": [
    "arn:aws:s3:::nyayai-documents-*/*",
    "arn:aws:s3:::nyayai-audio-*/*"
  ]
}
```

**Free Tier**: 5GB storage, 20,000 GET, 2,000 PUT requests/month
**Cost After**: $0.023 per GB/month

---

### 5. AWS Lambda (Compute)
**Purpose**: Serverless backend functions

**Functions**:
- `upload` - Generate presigned S3 URLs (256MB, 30s timeout)
- `process` - Textract + Bedrock processing (1024MB, 300s timeout)
- `translate` - Hindi translation (512MB, 60s timeout)
- `audio` - Polly audio generation (512MB, 60s timeout)

**Setup Required**:
- ✅ Automatically deployed by Serverless Framework
- ✅ IAM roles auto-created

**IAM Permissions**: See above for each service

**Free Tier**: 1M requests/month, 400,000 GB-seconds compute
**Cost After**: $0.20 per 1M requests, $0.0000166667 per GB-second

---

### 6. Amazon API Gateway (REST API)
**Purpose**: HTTP endpoints for frontend

**Endpoints**:
- `POST /api/upload/presigned` - Get upload URL
- `POST /api/process` - Process document
- `POST /api/translate` - Translate to Hindi
- `POST /api/audio` - Generate audio

**Setup Required**:
- ✅ Automatically created by Serverless Framework
- ✅ CORS configured

**Free Tier**: 1M API calls/month for first 12 months
**Cost After**: $3.50 per million requests

---

### 7. Amazon CloudWatch (Monitoring)
**Purpose**: Logs and metrics

**Setup Required**:
- ✅ Automatically enabled for Lambda
- ✅ Log retention: 7 days (configurable)

**IAM Permissions Needed**:
```json
{
  "Effect": "Allow",
  "Action": [
    "logs:CreateLogGroup",
    "logs:CreateLogStream",
    "logs:PutLogEvents"
  ],
  "Resource": "arn:aws:logs:*:*:*"
}
```

**Free Tier**: 5GB ingestion, 5GB storage
**Cost After**: $0.50 per GB ingested

---

## 📋 Pre-Deployment Checklist

### AWS Account Setup
- [ ] AWS account created and billing enabled
- [ ] Credit card added (for charges beyond free tier)
- [ ] MFA enabled on root account
- [ ] IAM user created for deployment
- [ ] AWS CLI installed and configured

### Service Access
- [ ] Amazon Bedrock access enabled
- [ ] Claude 3 Haiku model access granted
- [ ] Verified all services available in us-east-1

### IAM Configuration
- [ ] Deployment user created
- [ ] Required policies attached
- [ ] Access keys generated and saved securely
- [ ] Keys configured in AWS CLI

### Billing & Monitoring
- [ ] Billing alerts configured ($20 threshold)
- [ ] CloudWatch alarms set up
- [ ] Cost Explorer enabled
- [ ] Budget created

---

## 💰 Cost Breakdown (Estimated)

### Free Tier (First 12 Months)
- Lambda: 1M requests ✅
- S3: 5GB storage ✅
- Textract: 1,000 pages (first 3 months) ✅
- Polly: 5M characters ✅
- API Gateway: 1M requests ✅
- CloudWatch: 5GB logs ✅

### Expected Monthly Cost (1000 users)
| Service | Usage | Cost |
|---------|-------|------|
| Lambda | Within free tier | $0 |
| S3 | ~2GB storage | $1 |
| Textract | 1,000 pages | $5 |
| Bedrock | ~10M tokens | $10 |
| Polly | Within free tier | $0 |
| API Gateway | Within free tier | $0 |
| CloudWatch | Within free tier | $0 |
| **TOTAL** | | **~$16/month** |

### Cost Optimization Tips
1. **Auto-delete old files**: 7-day retention for documents, 1-day for audio
2. **Use Claude Haiku**: Cheapest Bedrock model
3. **Efficient prompts**: Minimize token usage
4. **Batch operations**: Reduce API calls where possible
5. **Monitor usage**: Set up billing alerts

---

## 🔐 Security Requirements

### IAM Best Practices
- ✅ Use IAM roles for Lambda (not access keys)
- ✅ Least privilege principle
- ✅ Separate dev/prod environments
- ✅ Regular key rotation
- ✅ MFA on all accounts

### Data Security
- ✅ S3 encryption at rest (AES-256)
- ✅ HTTPS for all API calls
- ✅ Presigned URLs with short expiration
- ✅ No PII in CloudWatch logs
- ✅ Auto-delete sensitive data

### Network Security
- ✅ API Gateway rate limiting
- ✅ CORS properly configured
- ✅ Private S3 buckets (presigned URLs only)
- ✅ Lambda in VPC (optional, for production)

---

## 🚨 Common Issues & Solutions

### Issue: Bedrock Access Denied
**Error**: `AccessDeniedException: User is not authorized to perform: bedrock:InvokeModel`

**Solution**:
1. Go to Bedrock console
2. Enable Claude 3 Haiku model access
3. Wait for "Access granted" status
4. Verify IAM role has `bedrock:InvokeModel` permission

### Issue: Lambda Timeout
**Error**: `Task timed out after 30.00 seconds`

**Solution**:
1. Increase timeout in `serverless.yml`
2. Process function already set to 300s
3. Check CloudWatch logs for actual error

### Issue: S3 CORS Error
**Error**: `Access to fetch at ... has been blocked by CORS policy`

**Solution**:
1. Verify CORS in `serverless.yml` S3 bucket config
2. Check API Gateway CORS settings
3. Ensure frontend uses correct API URL

### Issue: High Costs
**Error**: Unexpected AWS bill

**Solution**:
1. Check CloudWatch metrics for usage spikes
2. Verify lifecycle policies are active
3. Review Bedrock token usage
4. Enable detailed billing reports
5. Set up budget alerts

---

## 📞 Support Resources

- **AWS Documentation**: https://docs.aws.amazon.com/
- **Bedrock Pricing**: https://aws.amazon.com/bedrock/pricing/
- **Textract Pricing**: https://aws.amazon.com/textract/pricing/
- **Polly Pricing**: https://aws.amazon.com/polly/pricing/
- **AWS Support**: https://console.aws.amazon.com/support/
- **AWS Free Tier**: https://aws.amazon.com/free/

---

## ✅ Deployment Verification

After deployment, verify:
- [ ] All Lambda functions deployed successfully
- [ ] S3 buckets created with correct policies
- [ ] API Gateway endpoints accessible
- [ ] Bedrock model access working
- [ ] Textract processing documents
- [ ] Polly generating audio
- [ ] CloudWatch logs appearing
- [ ] Frontend can call backend APIs
- [ ] End-to-end document processing works

---

## 🎯 Next Steps

1. **Complete AWS Setup**: Follow [AWS_SETUP.md](AWS_SETUP.md)
2. **Deploy Backend**: Follow [DEPLOYMENT.md](DEPLOYMENT.md)
3. **Test Application**: Upload a test document
4. **Monitor Costs**: Check AWS Cost Explorer daily
5. **Set Up Alerts**: Configure billing and error alarms
6. **Production Hardening**: Enable WAF, CloudFront, etc.
