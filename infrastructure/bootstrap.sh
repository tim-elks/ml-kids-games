#!/usr/bin/env bash
# Bootstrap: create the S3 bucket for Terraform remote state.
# Run this ONCE before your first `terraform init`.
set -euo pipefail

BUCKET_NAME="ml-kids-games-tfstate"
REGION="us-east-1"

echo "Creating Terraform state bucket: $BUCKET_NAME"

aws s3api create-bucket \
  --bucket "$BUCKET_NAME" \
  --region "$REGION" \
  --create-bucket-configuration LocationConstraint="$REGION" 2>/dev/null || echo "Bucket already exists."

aws s3api put-bucket-versioning \
  --bucket "$BUCKET_NAME" \
  --versioning-configuration Status=Enabled

aws s3api put-public-access-block \
  --bucket "$BUCKET_NAME" \
  --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

echo "Done. Now run: cd infrastructure && terraform init"
