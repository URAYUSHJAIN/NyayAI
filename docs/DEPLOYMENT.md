# Deployment Guide

## Quick Start

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
bun install
```

### 2. Configure AWS

Ensure AWS CLI is configured:
```bash
aws configure
# Enter your AWS credentials and set region to us-east-1
```

### 3. Enable Bedrock Access

1. Go to AWS Console → Amazon Bedrock
2. Click "Model access" → "Manage model access"
3. Enable "Anthropic Claude 3 Haiku"
4. Submit request (instant approval)

### 4. Deploy Backend

```bash
cd backend
npm run deploy:dev
```

**Save the API Gateway URL from the output!**

Example output:
```
endpoints:
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/api/upload/presigned
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/api/process
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/api/translate
  POST - https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/api/audio
```

### 5. Update Frontend Configuration

Edit `frontend/.env.production`:
```bash
VITE_API_URL=https://abc123xyz.execute-api.us-east-1.amazonaws.com/dev/api
```

### 6. Build Frontend

```bash
cd frontend
bun run build
```

### 7. Deploy Frontend to S3

```bash
# Create bucket
aws s3 mb s3://nyayai-frontend-prod --region us-east-1

# Enable website hosting
aws s3 website s3://nyayai-frontend-prod \
  --index-document index.html \
  --error-document index.html

# Upload files
aws s3 sync dist/ s3://nyayai-frontend-prod --delete

# Set bucket policy for public access
aws s3api put-bucket-policy \
  --bucket nyayai-frontend-prod \
  --policy '{
    "Version": "2012-10-17",
    "Statement": [{
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::nyayai-frontend-prod/*"
    }]
  }'
```

### 8. Access Your Application

Open: `http://nyayai-frontend-prod.s3-website-us-east-1.amazonaws.com`

## Production Deployment

### Backend Production

```bash
cd backend
npm run deploy:prod
```

### Frontend Production

```bash
cd frontend
bun run build
aws s3 sync dist/ s3://nyayai-frontend-prod --delete
```

## CI/CD with GitHub Actions

The project includes GitHub Actions workflow at `.github/workflows/deploy.yml`.

### Setup GitHub Secrets

Add these secrets to your GitHub repository:

1. `AWS_ACCESS_KEY_ID`
2. `AWS_SECRET_ACCESS_KEY`
3. `API_URL` (your API Gateway URL)

### Automatic Deployment

Push to `main` branch → Deploys to production
Push to `develop` branch → Deploys to dev

## Local Development

### Backend Local Testing

```bash
cd backend
npm run local
```

This starts serverless-offline on `http://localhost:3000`

### Frontend Local Development

```bash
cd frontend
bun run dev
```

This starts Vite dev server on `http://localhost:5173`

Update `frontend/.env.development`:
```bash
VITE_API_URL=http://localhost:3000/api
```

## Monitoring

### View Lambda Logs

```bash
# Process function logs
npm run logs

# Or specific function
serverless logs -f upload --tail
serverless logs -f process --tail
serverless logs -f translate --tail
serverless logs -f audio --tail
```

### CloudWatch Dashboard

1. Go to AWS Console → CloudWatch
2. View metrics for:
   - Lambda invocations
   - API Gateway requests
   - S3 operations
   - Textract usage
   - Polly usage

## Rollback

### Backend Rollback

```bash
serverless rollback --timestamp TIMESTAMP
```

### Frontend Rollback

```bash
# Restore previous version from S3 versioning
aws s3api list-object-versions --bucket nyayai-frontend-prod
aws s3api copy-object --copy-source nyayai-frontend-prod/index.html?versionId=VERSION_ID
```

## Cleanup

### Remove All Resources

```bash
# Backend
cd backend
serverless remove --stage dev

# Frontend
aws s3 rb s3://nyayai-frontend-prod --force
```

## Troubleshooting

### Deployment Fails

**Issue**: Serverless deployment fails
**Solution**: 
- Check AWS credentials: `aws sts get-caller-identity`
- Verify IAM permissions
- Check CloudFormation stack in AWS Console

### API Gateway 502 Error

**Issue**: API returns 502 Bad Gateway
**Solution**:
- Check Lambda function logs in CloudWatch
- Verify Lambda has correct IAM permissions
- Check Lambda timeout settings

### CORS Errors

**Issue**: Browser shows CORS error
**Solution**:
- Verify CORS configuration in serverless.yml
- Check API Gateway CORS settings
- Ensure frontend uses correct API URL

### Bedrock Access Denied

**Issue**: "Access Denied" when calling Bedrock
**Solution**:
- Enable Claude 3 Haiku in Bedrock console
- Check IAM role has `bedrock:InvokeModel` permission
- Verify model ID is correct

### S3 Upload Fails

**Issue**: File upload to S3 fails
**Solution**:
- Check presigned URL hasn't expired (5 min)
- Verify S3 bucket CORS configuration
- Check file size is under 10MB

## Performance Optimization

### Lambda Cold Starts

- Keep functions warm with scheduled pings (optional)
- Use provisioned concurrency for critical functions
- Minimize dependencies

### S3 Performance

- Use CloudFront CDN for frontend
- Enable S3 Transfer Acceleration
- Implement multipart upload for large files

### API Gateway

- Enable caching (costs extra)
- Use API Gateway throttling
- Implement request validation

## Security Checklist

- [ ] AWS credentials not in code
- [ ] S3 buckets have encryption enabled
- [ ] Lambda functions use least privilege IAM roles
- [ ] API Gateway has rate limiting
- [ ] CloudWatch logging enabled
- [ ] Billing alarms configured
- [ ] MFA enabled on AWS account
- [ ] Regular security audits

## Cost Monitoring

### Set Up Billing Alerts

```bash
aws cloudwatch put-metric-alarm \
  --alarm-name nyayai-billing \
  --alarm-description "Alert when charges exceed $20" \
  --metric-name EstimatedCharges \
  --namespace AWS/Billing \
  --statistic Maximum \
  --period 21600 \
  --evaluation-periods 1 \
  --threshold 20 \
  --comparison-operator GreaterThanThreshold
```

### Monitor Usage

- Check AWS Cost Explorer daily
- Review CloudWatch metrics
- Monitor S3 storage size
- Track Lambda invocations
- Monitor Bedrock token usage

## Support

For issues:
1. Check CloudWatch logs
2. Review AWS service health dashboard
3. Consult AWS documentation
4. Check GitHub issues
