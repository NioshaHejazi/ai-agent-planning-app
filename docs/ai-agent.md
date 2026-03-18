## AI Agent Design

### What the agent is

In this project, the **agent** is:

- A backend service that:
  - Reads a **goal** and its context (constraints + tasks).
  - Iteratively decides which **tool** to call.
  - Updates the **database state** after each step.
  - Logs each step in `tool_calls` and `agent_runs`.
- It is **not** just a single LLM completion; it’s a **loop** with decisions and memory.

### Agent loop

1. Load:
   - The target goal (title, description, constraints).
   - All existing tasks for that goal.
   - The number of previous tool calls (step counter).
2. Build an `AgentState` object.
3. Call `LlmService.decideNextTool(state)` to get a `ToolDecision`:
   - `create_tasks`: propose new tasks.
   - `schedule_tasks`: assign due dates over N days.
   - `finish`: return final summary and stop.
4. Execute the tool:
   - Modify `tasks` and/or related state in PostgreSQL.
5. Insert a `tool_calls` row with:
   - `agent_run_id`
   - `step_number`
   - `tool_name`
   - `input_json` (params)
   - `output_json` (tool result)
6. Repeat until:
   - The tool is `finish`, or
   - The loop hits a `maxSteps` safety limit.
7. Mark the `agent_runs` row as `completed` (or `failed` if errors).

### Tools

- **TaskCreationTool** (`create_tasks`):
  - Inserts new `tasks` rows for the target goal.
  - Used when the goal has no tasks or needs more detail.
- **SchedulerTool** (`schedule_tasks`):
  - Assigns `due_date` across a specified number of days.
  - Example: spread tasks over 7 days from “today”.
- (Extendable) **Query/Reflection tools**:
  - Could read current tasks or evaluate/adjust them in more advanced versions.

### Memory and traces

- **Memory**:
  - Stored in PostgreSQL tables:
    - `goals` (constraints in JSONB).
    - `tasks` (the current plan).
    - `agent_runs` (one per agent execution).
    - `tool_calls` (one per tool step).
- **Traces**:
  - `GET /agent/runs/:id/trace` returns:
    - The `agent_run` info (status, summary, timestamps).
    - An ordered list of `tool_calls` with inputs/outputs.
  - The frontend can display this as a **timeline** so you can explain:
    - Which tools were chosen.
    - Why the plan looks the way it does.

### Swappable LLM provider

- `LlmService` is where a real LLM API would live.
- The interface only needs to expose something like:

```ts
decideNextTool(state: AgentState): Promise<ToolDecision>;
```

- In production you would:
  - Call OpenAI/Anthropic/etc. here.
  - Keep API keys and model names in environment variables.
  - Keep the rest of the code independent of the specific provider.

