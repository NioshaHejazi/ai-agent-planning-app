## AI Agent Planner

An AI “agent” powered planning app built as a **production-style portfolio project** to showcase:

- **System design** (modular NestJS backend, Next.js frontend, AWS ECS + RDS deployment).
- **SQL/PostgreSQL** (real schema, relations, joins, migrations-ready).
- **API design** (versioned REST API, DTOs, validation, auth).
- **CI/CD & Docker** (GitHub Actions, backend/frontend pipelines, containerized services).

### Tech stack

- **Backend**: NestJS (TypeScript), TypeORM, JWT auth.
- **Database**: PostgreSQL (`users`, `goals`, `tasks`, `agent_runs`, `tool_calls`).
- **AI Agent**: LLM-style planning loop with tool calls and DB-backed memory.
- **Frontend**: Next.js 14 (App Router) + TypeScript.
- **Infra/DevOps**: Docker, `docker-compose` for local, GitHub Actions CI, AWS ECS + RDS deployment design.

### What the app does

- Users can register, log in, and create **goals** (e.g., “Learn NestJS in 4 weeks”).
- An **AI-like agent**:
  - Breaks the goal into **tasks**.
  - **Schedules** tasks across days.
  - Logs each step as a **tool call** in PostgreSQL for full traceability.
- The frontend shows:
  - A **dashboard** of goals.
  - Goal detail pages with tasks and a button to **run the agent**.
  - (Later) Agent run traces and status.

### How to run locally (without Docker)

1. **Start PostgreSQL** (for example via Docker):

```bash
docker run --name ai-agent-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ai_agent_planner -p 5432:5432 -d postgres:16
```

2. **Backend**:

```bash
cd backend
npm install
npm run build
npm run start:dev
```

Backend runs at `http://localhost:3000` with API under `/api/v1` and Swagger at `/api/docs`.

3. **Frontend**:

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3001` (if you use Docker) or `http://localhost:3000` in dev mode, depending on your config.

### How to run locally with Docker

From the project root:

```bash
docker compose up --build
```

- `backend`: `http://localhost:3000` (`/api/v1`, `/api/docs`).
- `frontend`: `http://localhost:3001`.
- `db` (Postgres): exposed on `localhost:5432`.

### Why this is interesting for interviews

- **Agentic behavior**: You can walk interviewers through the **agent loop**, its tools, and how traces are stored and visualized.
- **SQL-heavy**: Real normalized schema, foreign keys, JSONB constraints, and joins for reporting.
- **Clean APIs**: Versioned REST endpoints, DTO validation, structured errors, and Swagger docs.
- **Production-like DevOps**: Dockerized services, CI for backend and frontend, and a realistic AWS ECS + RDS deployment story.

For deeper details, see the `docs/` directory.

