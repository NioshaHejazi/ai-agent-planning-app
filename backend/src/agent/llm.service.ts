import { Injectable, Logger } from '@nestjs/common';

export interface AgentState {
  goalDescription: string;
  constraints: Record<string, unknown> | null;
  tasks: Array<{
    id?: string;
    title: string;
    description?: string | null;
    status: string;
    priority: number;
    dueDate?: Date | null;
  }>;
  step: number;
}

export type ToolDecision =
  | {
      tool: 'create_tasks';
      params: { tasks: { title: string; description?: string }[] };
      stop: false;
    }
  | {
      tool: 'schedule_tasks';
      params: { days: number };
      stop: false;
    }
  | {
      tool: 'finish';
      params: { summary: string };
      stop: true;
    };

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);

  /**
   * Main entrypoint used by the agent loop.
   *
   * If LLM env vars are set, this will call a real LLM API.
   * If not, it falls back to a simple deterministic planner so the app still works.
   */
  async decideNextTool(state: AgentState): Promise<ToolDecision> {
    const hasRealLlm =
      !!process.env.LLM_API_URL && !!process.env.LLM_API_KEY && !!process.env.LLM_MODEL;

    if (!hasRealLlm) {
      return this.simpleHeuristicDecision(state);
    }

    try {
      const decision = await this.callExternalLlm(state);
      return decision ?? this.simpleHeuristicDecision(state);
    } catch (err) {
      this.logger.error(`LLM call failed, falling back to heuristic: ${(err as Error).message}`);
      return this.simpleHeuristicDecision(state);
    }
  }

  /**
   * Very simple built‑in planner used when no LLM is configured
   * or when the external call fails.
   */
  private simpleHeuristicDecision(state: AgentState): ToolDecision {
    if (state.step === 0 || state.tasks.length === 0) {
      return {
        tool: 'create_tasks',
        params: {
          tasks: [
            { title: `Understand goal: ${state.goalDescription}` },
            { title: 'Break goal into sub-tasks' },
            { title: 'Schedule tasks over days/weeks' },
          ],
        },
        stop: false,
      };
    }

    if (!state.tasks.some((t) => t.dueDate)) {
      return {
        tool: 'schedule_tasks',
        params: { days: 7 },
        stop: false,
      };
    }

    return {
      tool: 'finish',
      params: {
        summary: `Planned ${state.tasks.length} tasks for goal "${state.goalDescription}".`,
      },
      stop: true,
    };
  }

  /**
   * Call a generic LLM HTTP API.
   * You will plug in your provider by:
   * - Setting LLM_API_URL (endpoint)
   * - Setting LLM_API_KEY (secret)
   * - Setting LLM_MODEL (model name)
   *
   * Expected JSON response shape from the model:
   * {
   *   "tool": "create_tasks" | "schedule_tasks" | "finish",
   *   "params": { ... },
   *   "reasoning": "short explanation"
   * }
   */
  private async callExternalLlm(state: AgentState): Promise<ToolDecision | null> {
    const url = process.env.LLM_API_URL as string;
    const apiKey = process.env.LLM_API_KEY as string;
    const model = process.env.LLM_MODEL as string;

    const systemPrompt =
      'You are a planning agent. You MUST respond with ONLY a JSON object that selects a tool and its parameters.';

    const userPrompt = this.buildUserPrompt(state);

    // This is intentionally generic. You will adapt it to your provider's format.
    const body = {
      model,
      // For OpenAI / compatible APIs this would be "messages".
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`LLM API error ${res.status}: ${text}`);
    }

    const json = (await res.json()) as any;

    // You will adapt this part based on your provider's actual response shape.
    const content =
      json.choices?.[0]?.message?.content ??
      json.content ??
      json.output ??
      null;

    if (!content || typeof content !== 'string') {
      this.logger.warn('LLM response did not contain a usable content string');
      return null;
    }

    let parsed: any;
    try {
      parsed = JSON.parse(content);
    } catch (err) {
      this.logger.warn(`Failed to parse LLM JSON content: ${(err as Error).message}`);
      return null;
    }

    if (!parsed.tool || !parsed.params) {
      this.logger.warn('LLM JSON missing expected tool/params fields');
      return null;
    }

    if (parsed.tool === 'create_tasks') {
      return {
        tool: 'create_tasks',
        params: {
          tasks: Array.isArray(parsed.params.tasks) ? parsed.params.tasks : [],
        },
        stop: false,
      };
    }

    if (parsed.tool === 'schedule_tasks') {
      return {
        tool: 'schedule_tasks',
        params: {
          days: typeof parsed.params.days === 'number' ? parsed.params.days : 7,
        },
        stop: false,
      };
    }

    if (parsed.tool === 'finish') {
      return {
        tool: 'finish',
        params: {
          summary:
            typeof parsed.params.summary === 'string'
              ? parsed.params.summary
              : `Planned ${state.tasks.length} tasks for goal "${state.goalDescription}".`,
        },
        stop: true,
      };
    }

    this.logger.warn(`LLM returned unknown tool: ${parsed.tool}`);
    return null;
  }

  private buildUserPrompt(state: AgentState): string {
    const tasksSummary =
      state.tasks.length === 0
        ? 'No tasks exist yet.'
        : state.tasks
            .slice(0, 10)
            .map(
              (t, idx) =>
                `${idx + 1}. [${t.status}] ${t.title}${
                  t.dueDate ? ` (due ${t.dueDate.toISOString().slice(0, 10)})` : ''
                }`,
            )
            .join('\n');

    const constraintsText = state.constraints
      ? JSON.stringify(state.constraints, null, 2)
      : 'None';

    return `
Goal:
${state.goalDescription}

Constraints (JSON):
${constraintsText}

Existing tasks:
${tasksSummary}

Current step: ${state.step}

You have these tools:
1) "create_tasks" with params { "tasks": [{ "title": string, "description"?: string }] }
2) "schedule_tasks" with params { "days": number } to spread tasks over that many days from today
3) "finish" with params { "summary": string } when the plan looks good enough

Respond with ONLY a JSON object like:
{
  "tool": "create_tasks" | "schedule_tasks" | "finish",
  "params": { ... },
  "reasoning": "short explanation"
}
`.trim();
  }
}

