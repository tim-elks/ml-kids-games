# ml-kids-games

Python-powered, cloud-native app for hosting ML-powered learning games for kids.

## Architecture

```
User → CloudFront → S3 (React SPA)
                 → ALB → ECS Fargate (FastAPI) → Amazon Bedrock
```

| Layer | Technology |
|---|---|
| Frontend | React + Vite + TypeScript → S3 + CloudFront |
| Backend | FastAPI (Python) → Docker → ECS Fargate |
| LLM | Amazon Bedrock (Claude Haiku) |
| IaC | Terraform |
| CI/CD | GitHub Actions |

## Local Development

**Option 1 — docker-compose (full stack):**
```bash
docker-compose up
# Frontend: http://localhost:5173
# Backend:  http://localhost:8000
```

**Option 2 — run individually:**
```bash
# Backend
cd backend
pip install -r requirements.txt
USE_MOCK_LLM=true uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api/*` to `http://localhost:8000`, so no CORS setup is needed.

`USE_MOCK_LLM=true` skips real Bedrock calls — no AWS credentials needed locally.

## Deployment

### 1. Bootstrap Terraform state (once)
```bash
aws configure  # set your AWS credentials
bash infrastructure/bootstrap.sh
```

### 2. Deploy infrastructure
```bash
cd infrastructure
terraform init
terraform apply
```

### 3. Add GitHub Actions secrets
After `terraform apply`, add these secrets to the GitHub repo:

| Secret | Value (from `terraform output`) |
|---|---|
| `AWS_ROLE_ARN` | ARN of the `ml-kids-games-github-actions` IAM role |
| `FRONTEND_BUCKET_NAME` | `terraform output frontend_bucket_name` |
| `CLOUDFRONT_DISTRIBUTION_ID` | from `terraform output cloudfront_url` |

### 4. Push to `main` — CI/CD handles the rest

## Project Structure

```
ml-kids-games/
├── frontend/           # React SPA (Vite)
├── backend/            # FastAPI app
│   ├── app/
│   │   ├── main.py
│   │   ├── routers/games.py
│   │   └── services/bedrock.py
│   └── Dockerfile
├── infrastructure/     # Terraform
│   ├── bootstrap.sh    # run once before terraform init
│   ├── main.tf
│   ├── vpc.tf
│   ├── ecs.tf / ecr.tf / alb.tf / s3_cloudfront.tf / iam.tf
│   └── outputs.tf
└── .github/workflows/  # CI/CD
    ├── backend.yml
    └── frontend.yml
```
