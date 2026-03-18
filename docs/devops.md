## DevOps, CI/CD, and AWS Deployment

### Local environment (Docker + docker-compose)

- `docker-compose.yml` defines three services:
  - `db`: PostgreSQL 16 with `ai_agent_planner` database.
  - `backend`: NestJS app built from `backend/Dockerfile`, talks to `db`.
  - `frontend`: Next.js app built from `frontend/Dockerfile`, talks to backend via `NEXT_PUBLIC_API_BASE_URL`.

Run all three with:

```bash
docker compose up --build
```

### CI with GitHub Actions

Workflow: `.github/workflows/ci.yml`

- Triggers on all `push` and `pull_request`.
- **Backend job**:
  - Uses Node 20.
  - `npm ci`
  - `npm run lint` (if defined)
  - `npm test` (if defined)
  - `npm run build`
- **Frontend job**:
  - Uses Node 20.
  - `npm ci`
  - `npm run lint` (if defined)
  - `npm test` (if defined)
  - `npm run build`

This gives you a clear story about:

- Automated builds on every push/PR.
- Separate pipelines for API and UI.

### Docker images

- **Backend Dockerfile** (`backend/Dockerfile`):
  - Multi-stage build on `node:20-alpine`.
  - Stage 1: install deps, run `npm run build`.
  - Stage 2: install production deps only, copy `dist`, run `node dist/main.js`.

- **Frontend Dockerfile** (`frontend/Dockerfile`):
  - Multi-stage build on `node:20-alpine`.
  - Stage 1: install deps, run `npm run build`.
  - Stage 2: install production deps, copy `.next`, `public`, `next.config.mjs`, run `npm start`.

### AWS deployment design (ECS Fargate + RDS + ECR)

#### Core AWS components

- **ECR**:
  - Private container registry for:
    - `backend` image.
    - `frontend` image.
- **RDS (PostgreSQL)**:
  - Managed Postgres instance for production.
  - Lives in private subnets.
- **ECS Fargate**:
  - Runs containers without managing EC2 servers.
  - Two services (can be separate or combined):
    - `backend-service`: runs NestJS container.
    - `frontend-service`: runs Next.js container.
- **Application Load Balancer (ALB)**:
  - Public entrypoint that routes HTTP/HTTPS to ECS services.
  - Example:
    - `/api/*` → backend tasks.
    - Everything else → frontend tasks.
- **VPC**:
  - Public subnets:
    - ALB.
  - Private subnets:
    - ECS tasks (backend + frontend).
    - RDS PostgreSQL.

#### High-level request flow

1. User hits `https://app.your-domain.com`.
2. Route 53 → ALB (HTTPS).
3. ALB target group routes:
   - `/api/v1/...` → backend ECS service.
   - `/` and frontend routes → frontend ECS service.
4. Backend connects to RDS Postgres using environment variables (`DB_HOST`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`).
5. Logs and metrics go to CloudWatch (and optional other tools).

### CI/CD to AWS (conceptual workflow)

You can add a second workflow, e.g. `.github/workflows/deploy-ecs.yml`, triggered on pushes to `main`:

1. **Build and push Docker images**:
   - Use `aws-actions/configure-aws-credentials` with secrets:
     - `AWS_ACCESS_KEY_ID`
     - `AWS_SECRET_ACCESS_KEY`
     - `AWS_REGION`
   - Log in to ECR with `aws-actions/amazon-ecr-login`.
   - Build and push:
     - `backend` image → `ECR_BACKEND_REPO`.
     - `frontend` image → `ECR_FRONTEND_REPO`.

2. **Update ECS services**:
   - Use `aws-actions/amazon-ecs-deploy` (or `aws ecs update-service` via CLI).
   - Point `backend-service` and `frontend-service` to the new image tags.
   - ECS does a rolling deployment behind the ALB.

### Scaling and reliability story

- **Scaling**:
  - Each ECS service has a desired count (e.g., 2 tasks).
  - Auto-scaling policies based on CPU/memory or ALB request count.
- **Reliability**:
  - ALB health checks ensure only healthy tasks receive traffic.
  - If a task fails, ECS replaces it automatically.
  - RDS handles backups and multi-AZ (if configured).
- **Observability**:
  - CloudWatch Logs for backend and frontend containers.
  - CloudWatch metrics for ECS tasks, ALB, and RDS.

This gives you a very **interview-friendly** architecture: Dockerized services, CI builds, ECR/ECS deployment, and an RDS-backed database in private subnets.

