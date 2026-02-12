#!/bin/bash

# NyayAI Deployment Script
# This script automates the deployment of NyayAI to AWS

set -e  # Exit on error

echo "🚀 NyayAI Deployment Script"
echo "================================"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+"
    exit 1
fi
echo "✅ Node.js $(node --version)"

# Check Bun
if ! command -v bun &> /dev/null; then
    echo "❌ Bun is not installed. Install: curl -fsSL https://bun.sh/install | bash"
    exit 1
fi
echo "✅ Bun $(bun --version)"

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install AWS CLI"
    exit 1
fi
echo "✅ AWS CLI $(aws --version)"

# Check AWS credentials
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured. Run: aws configure"
    exit 1
fi
echo "✅ AWS credentials configured"

echo ""
echo "================================"
echo ""

# Deploy backend
echo "📦 Deploying backend..."
cd backend
npm install
npm run deploy:dev

echo ""
echo "✅ Backend deployed successfully!"
echo ""
echo "⚠️  IMPORTANT: Copy the API Gateway URL from above"
echo ""

# Get API URL
API_URL=$(aws cloudformation describe-stacks \
    --stack-name nyayai-mvp-dev \
    --query 'Stacks[0].Outputs[?OutputKey==`ServiceEndpoint`].OutputValue' \
    --output text 2>/dev/null || echo "")

if [ -n "$API_URL" ]; then
    echo "📝 Your API URL: ${API_URL}/api"
    echo ""
    
    # Update frontend env
    cd ../frontend
    echo "VITE_API_URL=${API_URL}/api" > .env.production
    echo "✅ Frontend .env.production updated"
else
    echo "⚠️  Could not auto-detect API URL. Please update frontend/.env.production manually"
    cd ../frontend
fi

echo ""
echo "================================"
echo ""

# Build frontend
echo "🏗️  Building frontend..."
bun install
bun run build

echo ""
echo "✅ Frontend built successfully!"
echo ""

# Deploy frontend to S3
echo "☁️  Deploying frontend to S3..."

BUCKET_NAME="nyayai-frontend-prod"

# Create bucket if it doesn't exist
if ! aws s3 ls "s3://${BUCKET_NAME}" 2>&1 | grep -q 'NoSuchBucket'; then
    echo "📦 Creating S3 bucket..."
    aws s3 mb "s3://${BUCKET_NAME}" --region us-east-1
fi

# Enable website hosting
echo "🌐 Enabling website hosting..."
aws s3 website "s3://${BUCKET_NAME}" \
    --index-document index.html \
    --error-document index.html

# Upload files
echo "📤 Uploading files..."
aws s3 sync dist/ "s3://${BUCKET_NAME}" --delete

# Set bucket policy
echo "🔓 Setting bucket policy..."
cat > /tmp/bucket-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadGetObject",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::${BUCKET_NAME}/*"
  }]
}
EOF

aws s3api put-bucket-policy \
    --bucket "${BUCKET_NAME}" \
    --policy file:///tmp/bucket-policy.json

rm /tmp/bucket-policy.json

echo ""
echo "================================"
echo ""
echo "✅ Deployment Complete!"
echo ""
echo "🌐 Your application is live at:"
echo "   http://${BUCKET_NAME}.s3-website-us-east-1.amazonaws.com"
echo ""
echo "📚 Next steps:"
echo "   1. Test the application"
echo "   2. Set up CloudWatch alarms"
echo "   3. Configure custom domain (optional)"
echo ""
echo "📖 Documentation:"
echo "   - AWS Setup: docs/AWS_SETUP.md"
echo "   - Deployment: docs/DEPLOYMENT.md"
echo "   - Requirements: docs/AWS_REQUIREMENTS.md"
echo ""
echo "================================"
