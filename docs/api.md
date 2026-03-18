## API Overview

Base URL: `/api/v1`

All authenticated endpoints use **Bearer JWT** in the `Authorization` header:

```http
Authorization: Bearer <accessToken>
```

Swagger docs are available at `/api/docs`.

### Auth

- `POST /auth/register`
  - **Body**:
    - `email` (string, required)
    - `password` (string, min length 6)
  - **Response**: `{ id: string, email: string }`

- `POST /auth/login`
  - **Body**:
    - `email` (string)
    - `password` (string)
  - **Response**: `{ accessToken: string }`

### Goals

- `POST /goals`
  - **Auth**: required.
  - **Body**:
    - `title` (string)
    - `description` (string)
    - `constraints` (optional JSON object)
  - **Response**: full goal object, including `id`.

- `GET /goals`
  - **Auth**: required.
  - Lists all goals for the authenticated user.

- `GET /goals/:id`
  - **Auth**: required.
  - Returns one goal plus its tasks.

### Tasks

- `GET /tasks`
  - **Auth**: required.
  - **Query params** (optional):
    - `goalId` (filter by goal)
    - `status` (filter by status)

- `POST /tasks`
  - **Auth**: required.
  - **Body**:
    - `goalId` (UUID; must belong to the user)
    - `title` (string)
    - `description` (optional string)

- `PATCH /tasks/:id`
  - **Auth**: required.
  - **Body** (all optional):
    - `status` (`pending | in_progress | blocked | completed`)
    - `title`
    - `description`

- `DELETE /tasks/:id`
  - **Auth**: required.
  - Deletes a task if it belongs to the user.

### Agent

- `POST /agent/runs/goal/:goalId`
  - **Auth**: required.
  - Starts an agent run for a given goal.
  - For now, runs synchronously and returns the final `agent_run` row.

- `GET /agent/runs/:id`
  - **Auth**: required.
  - Returns a single run for this user (status, summary, timestamps, goal).

- `GET /agent/runs/:id/trace`
  - **Auth**: required.
  - Returns `{ run, calls }` where `calls` is the ordered list of tool calls
    (the “agent trace”).

