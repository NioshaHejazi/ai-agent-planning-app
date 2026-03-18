## How to Run Everything (Local, CI, AWS)

This file is written for **me** in simple language, step by step.

---

## 1. What data / dataset is used?

- There is **no external dataset**.
- The “data” is:
  - Users I create (email + password).
  - Goals I type in (title, description, constraints).
  - Tasks the agent creates and schedules.
- All of this is stored in **PostgreSQL** in these tables:
  - `users`, `goals`, `tasks`, `agent_runs`, `tool_calls`.

So I don’t have to download or prepare any dataset. I just create goals in the app and the agent works on them.

---

## 2. Run everything locally (no Docker)

### 2.1. Start PostgreSQL

If I have Docker installed, I can start Postgres like this:

```bash
docker run --name ai-agent-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ai_agent_planner \
  -p 5432:5432 \
  -d postgres:16
```

This gives me:

- host: `localhost`
- port: `5432`
- user: `postgres`
- password: `postgres`
- database: `ai_agent_planner`

### 2.2. Run the backend

From the `backend` folder:

```bash
cd backend
npm install
npm run build
npm run start:dev
```

Environment variables (defaults are already in the code, I can override if I want):

- `DB_HOST` = `localhost`
- `DB_PORT` = `5432`
- `DB_USERNAME` = `postgres`
- `DB_PASSWORD` = `postgres`
- `DB_NAME` = `ai_agent_planner`
- `JWT_SECRET` = any secret string (default `dev-secret`)

The backend will listen on:

- Base URL: `http://localhost:3000`
- APIs: `http://localhost:3000/api/v1/...`
- Swagger docs: `http://localhost:3000/api/docs`

### 2.3. Run the frontend

From the `frontend` folder:

```bash
cd ../frontend
npm install
npm run dev
```

The frontend will run at (by default Next.js dev):

- `http://localhost:3000` (if only frontend is running)

or, if I want it separate, I can set:

- `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1` in `.env.local`

Then I can:

1. Open the browser.
2. Go to the frontend URL.
3. Register a user.
4. Log in.
5. Create a goal.
6. Open the goal and click “Run agent for this goal”.

---

## 3. Run everything with Docker (local)

From the **project root**:

```bash
docker compose up --build
```

This will start:

- `db`: Postgres at `localhost:5432`.
- `backend`: NestJS API at `http://localhost:3000`.
- `frontend`: Next.js app at `http://localhost:3001`.

Then I can open:

- `http://localhost:3001` → frontend.
- `http://localhost:3000/api/docs` → backend Swagger.

To stop:

```bash
docker compose down
```

---

## 4. GitHub Actions CI – what it does

Files:

- `.github/workflows/ci.yml`

On every **push** or **pull request**, it:

1. Runs a **backend job**:
   - Uses Node 20.
   - Goes into `backend` folder.
   - Runs `npm ci`.
   - Runs `npm run lint` (if it exists).
   - Runs `npm test` (if it exists).
   - Runs `npm run build`.
2. Runs a **frontend job**:
   - Uses Node 20.
   - Goes into `frontend` folder.
   - Runs `npm ci`.
   - Runs `npm run lint` (if it exists).
   - Runs `npm test` (if it exists).
   - Runs `npm run build`.

So CI checks that both backend and frontend **compile and pass basic checks** on every change.

---

## 5. AWS – step-by-step guide (ECS + RDS)

This is the **high-level but concrete** process I can describe in interviews. In real life, I would use the AWS console or Terraform/CloudFormation, but the steps are the same.

### 5.1. Prerequisites

- AWS account.
- A VPC with:
  - **Public subnets** (for ALB).
  - **Private subnets** (for ECS tasks and RDS).
- A domain (optional) and Route 53 (optional) for a nice URL.

### 5.2. Create ECR repositories

In AWS ECR:

1. Create repository for backend image, e.g. `ai-agent-backend`.
2. Create repository for frontend image, e.g. `ai-agent-frontend`.

I will later push Docker images to these repos.

### 5.3. Create RDS Postgres

In AWS RDS:

1. Create a new **PostgreSQL** instance.
2. Put it in the **same VPC** and **private subnets**.
3. Set the DB name, user, and password (matching what the backend expects).
4. Make sure the **security group** allows inbound from the ECS tasks’ security group on port `5432`.

I will use the RDS endpoint as `DB_HOST` in ECS task definitions.

### 5.4. Create ECS cluster and task definitions

In AWS ECS:

1. Create an **ECS cluster** (Fargate).
2. Create two **task definitions** (Fargate):
   - **Backend task definition**:
     - Container image: `ECR backend repo` (e.g. `xxxxxxxxxx.dkr.ecr.region.amazonaws.com/ai-agent-backend:tag`).
     - Port mapping: container port `3000`.
     - Environment variables:
       - `DB_HOST` = RDS endpoint.
       - `DB_PORT` = `5432`.
       - `DB_USERNAME` / `DB_PASSWORD` / `DB_NAME`.
       - `JWT_SECRET`.
   - **Frontend task definition**:
     - Container image: `ECR frontend repo`.
     - Port mapping: container port `3000`.
     - Environment variables:
       - `NEXT_PUBLIC_API_BASE_URL` = URL for backend, for example `https://api.my-domain.com/api/v1` or internal ALB URL.

### 5.5. Create ECS services and ALB

1. Create an **Application Load Balancer**:
   - In public subnets.
   - HTTP/HTTPS listeners.
2. Create **target groups**:
   - One for the backend tasks.
   - One for the frontend tasks.
3. Create **ECS services** (Fargate) in the cluster:
   - `backend-service`:
     - Uses the backend task definition.
     - Attached to the backend target group.
   - `frontend-service`:
     - Uses the frontend task definition.
     - Attached to the frontend target group.
4. Configure **ALB routing**:
   - `path /api/*` → backend target group.
   - `path /*` → frontend target group.

Now, hitting the ALB DNS should serve the frontend and backend.

### 5.6. Connect domain (optional)

In Route 53:

1. Create an A record that points to the ALB.
2. Optionally use ACM for an HTTPS certificate and attach it to the ALB.

---

## 6. GitHub Actions – deploy to AWS

File:

- `.github/workflows/deploy-ecs.yml`

This workflow runs on **push to `main`** and does:

1. Configures AWS credentials using GitHub secrets:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
2. Logs into ECR.
3. Builds and pushes:
   - Backend image to `ECR_BACKEND_REPO`.
   - Frontend image to `ECR_FRONTEND_REPO`.
4. Calls ECS deploy action to update:
   - Backend service (using `ECS_BACKEND_TASK_DEFINITION`, `ECS_BACKEND_SERVICE`, `ECS_CLUSTER` secrets).
   - Frontend service (similar secrets).

So the story is:

- I push to `main` → GitHub builds new images → pushes to ECR → updates ECS services → ALB starts serving the new version.

---

## 7. Did I run things?

Inside this environment:

- I ran **`npm run build`** for the backend to ensure it compiles.
- I ran **`npm run build`** for the frontend, but it fails locally because my Node version is `18.14.1` and Next.js 14 requires `>=18.17.0`. In CI and Docker we use Node 20, which is correct.
- I did **not** run full Docker or ECS in this environment, but the configs are standard and designed to work once AWS resources and Node versions are set correctly.

When I actually run it on my own machine, I should:

1. Make sure the backend builds.
2. Make sure the frontend runs on a Node version compatible with Next.js (e.g. Node 20).
3. Use `docker compose up --build` for end-to-end local testing.
4. Then, if I want, connect the GitHub deploy workflow to real AWS resources.

