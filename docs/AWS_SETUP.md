# AWS Setup Guide for NyayAI

This guide will help you set up all required AWS services for the NyayAI application.

## Prerequisites

- AWS Account with billing enabled
- AWS CLI installed and configured
- Node.js 20+ installed
- Bun installed (for frontend)

## Step 1: Configure AWS CLI

```bash
aws configure
```

Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region: `us-east-1`
- Default output format: `json`

## Step 2: Enable Required AWS Services

### 2.1 Amazon Bedrock Access

1. Go to AWS Console → Amazon Bedrock
2. Navigate to "Model access" in the left sidebar
3. Click "Manage model access"
4. Enable access to: **Anthropic Claude 3 Haiku**
5. Submit the request (usually instant approval)

### 2.2 Verify Service Availability

Ensure these services are available in `us-east-1`:
- ✅ AWS Lambda
- ✅ Amazon S3
- ✅ Amazon Textract
- ✅ Amazon Bedrock
- ✅ Amazon Polly
- ✅ API Gateway
- ✅ CloudWatch

## Step 3: Create IAM User for Deployment

1. Go to IAM → Users → Create User
2. User name: `nyayai-deployer`
3. Attach policies:
   - `AWSLambdaFullAccess`
   - `AmazonS3FullAccess`
   - `AmazonTextractFullAccess`
   - `AmazonPollyFullAccess`
   - `CloudWatchLogsFullAccess`
   - `IAMFullAccess` (for creating Lambda execution roles)
   - `AmazonAPIGatewayAdministrator`

4. Create access key → Download credentials

## Step 4: Set Up Environment Variables

### Backend (.env)
```bash
# Not needed - serverless.yml handles this
```

### Frontend (.env.production)
```bash
VITE_API_URL=https://YOUR_API_GATEWAY_URL/api
```

## Step 5: Deploy Backend

```bash
cd backend
npm install
npm run deploy:dev
```

This will:
- Create S3 buckets (documents and audio)
- Deploy Lambda functions
- Create API Gateway endpoints
- Set up IAM roles

**Save the API Gateway URL from the output!**

## Step 6: Update Frontend Configuration

Update `frontend/.env.production` with your API Gateway URL:
```bash
VITE_API_URL=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev/api
```

## Step 7: Deploy Frontend

```bash
cd frontend
bun install
bun run build

# Create S3 bucket for frontend
aws s3 mb s3://nyayai-frontend-prod --region us-east-1

# Enable static website hosting
aws s3 website s3://nyayai-frontend-prod --index-document index.html --error-document index.html

# Upload build
aws s3 sync dist/ s3://nyayai-frontend-prod --delete

# Make bucket public (for website hosting)
aws s3api put-bucket-policy --bucket nyayai-frontend-prod --policy file://bucket-policy.json
```

Create `bucket-policy.json`:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::nyayai-frontend-prod/*"
    }
  ]
}
```

## Step 8: Set Up CloudWatch Alarms

```bash
# Lambda error rate alarm
aws cloudwatch put-metric-alarm \
  --alarm-name nyayai-lambda-errors \
  --alarm-description "Alert when Lambda error rate exceeds 5%" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --evaluation-periods 1 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold

# Billing alarm
aws cloudwatch put-metric-alarm \
  --alarm-name nyayai-billing-alert \
  --alarm-description "Alert when estimated charges exceed $20" \
  --metric-name EstimatedCharges \
  --namespace AWS/Billing \
  --statistic Maximum \
  --period 21600 \
  --evaluation-periods 1 \
  --threshold 20 \
  --comparison-operator GreaterThanThreshold
```

## Step 9: Test the Application

1. Open the S3 website URL: `http://nyayai-frontend-prod.s3-website-us-east-1.amazonaws.com`
2. Upload a test PDF document
3. Verify text extraction works
4. Test Hindi translation
5. Test audio generation

## AWS Free Tier Limits

Monitor your usage to stay within free tier:

- **Lambda**: 1M requests/month, 400,000 GB-seconds
- **S3**: 5GB storage, 20,000 GET, 2,000 PUT requests
- **Textract**: 1,000 pages/month
- **Polly**: 5M characters/month
- **API Gateway**: 1M requests/month
- **Bedrock**: Pay-per-use (Claude Haiku is cheapest)

## Cost Estimation (1000 users/month)

- Lambda: Free tier
- S3: ~$1
- Textract: ~$5
- Bedrock (Claude Haiku): ~$10
- Polly: Free tier
- API Gateway: Free tier
- **Total: ~$16/month**

## Troubleshooting

### Bedrock Access Denied
- Ensure you've enabled Claude 3 Haiku in Bedrock console
- Check IAM permissions include `bedrock:InvokeModel`

### CORS Errors
- Verify API Gateway CORS is configured in serverless.yml
- Check frontend is using correct API URL

### Lambda Timeout
- Increase timeout in serverless.yml (currently 300s for process function)
- Check CloudWatch logs for specific errors

### S3 Upload Fails
- Verify presigned URL expiration (5 minutes)
- Check S3 bucket CORS configuration

## Security Best Practices

1. **Never commit AWS credentials** to git
2. Use **IAM roles** with least privilege
3. Enable **S3 encryption** (already configured)
4. Set up **CloudTrail** for audit logging
5. Use **AWS Secrets Manager** for sensitive config (production)
6. Enable **MFA** on AWS root account
7. Regularly **rotate access keys**

## Next Steps

- Set up CloudFront for CDN (optional)
- Configure custom domain with Route 53
- Set up CI/CD with GitHub Actions
- Enable AWS WAF for security
- Set up backup and disaster recovery
