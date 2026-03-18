## Architecture Overview

### High-level components

- **Frontend (Next.js)**:
  - Provides pages for auth, dashboard, goal creation, and goal detail.
  - Communicates only with the backend REST API (`/api/v1/...`).
- **Backend (NestJS)**:
  - Handles authentication, goals, tasks, and the AI agent orchestration.
  - Exposes a versioned REST API and Swagger docs.
  - Uses PostgreSQL for all persistent state.
- **Database (PostgreSQL)**:
  - Stores users, goals, tasks, agent runs, and tool call traces.
- **AI Agent layer**:
  - `LlmService` (LLM abstraction).
  - `AgentService` (loop and tools).
  - Persists decisions into `agent_runs` and `tool_calls`.
- **Infrastructure**:
  - Local: Docker + `docker-compose`.
  - Cloud (design): AWS ECS Fargate for containers, AWS RDS for PostgreSQL, AWS ECR for images, ALB for traffic.

### Backend modules and their responsibilities

- `AuthModule`:
  - JWT-based login/register.
  - Exposes `/auth/register` and `/auth/login`.
  - Provides `JwtAuthGuard` to secure other routes.
- `UsersModule`:
  - (Currently minimal) — basis for user management if extended.
- `GoalsModule`:
  - Manages goal CRUD for authenticated users.
  - Uses TypeORM repositories for `Goal` and `Task`.
- `TasksModule`:
  - Manages tasks and complex queries (joins goals and users to enforce ownership).
- `AgentModule`:
  - Implements the AI-like agent loop, tools, and trace logging.
  - Exposes `/agent/runs/...` endpoints.
- `LoggingModule`:
  - Placeholder for structured logging/observability if extended.

### Data flow: user request → agent → tools → DB → response/UI

```mermaid
flowchart LR
  user[User] --> ui[NextJS_UI]
  ui -->|HTTP (JSON)| api[Backend_API]
  api -->|JWT_auth| authGuard[JwtAuthGuard]
  authGuard --> controllers[Controllers]
  controllers --> services[Services]
  services --> db[(PostgreSQL)]

  subgraph agentLayer [Agent Layer]
    agentService[AgentService]
    llmService[LlmService]
    tools[Tools(TaskCreation,Scheduler)]
  end

  controllers --> agentService
  agentService --> db
  agentService --> tools
  tools --> db
  agentService --> llmService

  db --> controllers
  controllers --> ui
```

### Entity relationships (data model)

- `User 1 - N Goal`
- `Goal 1 - N Task`
- `User 1 - N AgentRun`
- `Goal 1 - N AgentRun`
- `AgentRun 1 - N ToolCall`

This allows you to:

- Query all goals for a user.
- Query tasks per goal (and aggregate by status).
- Query all agent runs for a goal or user.
- Reconstruct an **agent trace** from `tool_calls` for a run.

