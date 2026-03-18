import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AgentRun, AgentRunStatus } from '../entities/agent-run.entity';
import { ToolCall } from '../entities/tool-call.entity';
import { Goal } from '../entities/goal.entity';
import { Task } from '../entities/task.entity';
import { LlmService, AgentState, ToolDecision } from './llm.service';

export interface StartAgentRunOptions {
  userId: string;
  goalId: string;
  maxSteps?: number;
}

@Injectable()
export class AgentService {
  constructor(
    @InjectRepository(AgentRun) private readonly runsRepo: Repository<AgentRun>,
    @InjectRepository(ToolCall) private readonly callsRepo: Repository<ToolCall>,
    @InjectRepository(Goal) private readonly goalsRepo: Repository<Goal>,
    @InjectRepository(Task) private readonly tasksRepo: Repository<Task>,
    private readonly llmService: LlmService,
  ) {}

  async startRun(options: StartAgentRunOptions): Promise<AgentRun> {
    const goal = await this.goalsRepo.findOne({
      where: { id: options.goalId, user: { id: options.userId } },
      relations: ['user'],
    });
    if (!goal) {
      throw new NotFoundException('Goal not found for this user');
    }

    const run = this.runsRepo.create({
      user: goal.user,
      goal,
      status: 'running',
      startedAt: new Date(),
    });
    const savedRun = await this.runsRepo.save(run);

    // For now we execute synchronously in-process with a small step limit.
    await this.executeLoop(savedRun.id, options.maxSteps ?? 5);
    return this.getRunForUser(options.userId, savedRun.id);
  }

  private async buildState(run: AgentRun): Promise<AgentState> {
    const goal = await this.goalsRepo.findOne({
      where: { id: run.goal.id },
      relations: ['tasks'],
    });
    if (!goal) {
      throw new NotFoundException('Goal not found');
    }
    const tasks = await this.tasksRepo.find({
      where: { goal: { id: goal.id } },
      order: { createdAt: 'ASC' },
    });
    const step = await this.callsRepo.count({ where: { agentRun: { id: run.id } } });
    return {
      goalDescription: goal.description,
      constraints: goal.constraints,
      tasks: tasks.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description ?? null,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate ?? null,
      })),
      step,
    };
  }

  private async recordToolCall(
    run: AgentRun,
    stepNumber: number,
    decision: ToolDecision,
    toolResult: unknown,
  ): Promise<void> {
    const call = this.callsRepo.create({
      agentRun: run,
      stepNumber,
      toolName: decision.tool,
      input: decision.params as Record<string, unknown>,
      output: { result: toolResult } as Record<string, unknown>,
    });
    await this.callsRepo.save(call);
  }

  private async executeLoop(runId: string, maxSteps: number): Promise<void> {
    let run = await this.runsRepo.findOne({
      where: { id: runId },
      relations: ['goal', 'goal.user'],
    });
    if (!run) {
      throw new NotFoundException('Agent run not found');
    }

    for (let i = 0; i < maxSteps; i++) {
      const state = await this.buildState(run);
      const decision = await this.llmService.decideNextTool(state);

      let result: unknown;
      if (decision.tool === 'create_tasks') {
        result = await this.applyCreateTasks(run, decision.params.tasks);
      } else if (decision.tool === 'schedule_tasks') {
        result = await this.applyScheduleTasks(run, decision.params.days);
      } else if (decision.tool === 'finish') {
        // finalize and stop
        run.status = 'completed';
        run.summary = decision.params.summary;
        run.finishedAt = new Date();
        await this.runsRepo.save(run);
        await this.recordToolCall(run, state.step + 1, decision, { finished: true });
        return;
      }

      await this.recordToolCall(run, state.step + 1, decision, result);
    }

    // If we exit due to maxSteps, mark as completed but indicate it in summary.
    run.status = 'completed';
    run.summary = (run.summary ?? '') + ' (stopped after maxSteps)';
    run.finishedAt = new Date();
    await this.runsRepo.save(run);
  }

  private async applyCreateTasks(
    run: AgentRun,
    tasks: { title: string; description?: string }[],
  ): Promise<{ createdTaskIds: string[] }> {
    const goal = await this.goalsRepo.findOne({
      where: { id: run.goal.id },
    });
    if (!goal) {
      throw new NotFoundException('Goal not found for create_tasks');
    }
    const entities = tasks.map((t) =>
      this.tasksRepo.create({
        goal,
        title: t.title,
        description: t.description ?? null,
      }),
    );
    const saved = await this.tasksRepo.save(entities);
    return { createdTaskIds: saved.map((t) => t.id) };
  }

  private async applyScheduleTasks(
    run: AgentRun,
    days: number,
  ): Promise<{ scheduledTaskIds: string[] }> {
    const goal = await this.goalsRepo.findOne({
      where: { id: run.goal.id },
    });
    if (!goal) {
      throw new NotFoundException('Goal not found for schedule_tasks');
    }
    const tasks = await this.tasksRepo.find({
      where: { goal: { id: goal.id } },
      order: { createdAt: 'ASC' },
    });
    const now = new Date();
    const updated: Task[] = [];
    tasks.forEach((task, index) => {
      const dayOffset = index % days;
      const due = new Date(now);
      due.setDate(now.getDate() + dayOffset);
      task.dueDate = due;
      updated.push(task);
    });
    const saved = await this.tasksRepo.save(updated);
    return { scheduledTaskIds: saved.map((t) => t.id) };
  }

  async getRunForUser(userId: string, runId: string): Promise<AgentRun> {
    const run = await this.runsRepo.findOne({
      where: { id: runId, user: { id: userId } },
      relations: ['goal'],
    });
    if (!run) {
      throw new NotFoundException('Run not found');
    }
    return run;
  }

  async getTraceForUser(
    userId: string,
    runId: string,
  ): Promise<{ run: AgentRun; calls: ToolCall[] }> {
    const run = await this.runsRepo.findOne({
      where: { id: runId, user: { id: userId } },
      relations: ['goal'],
    });
    if (!run) {
      throw new NotFoundException('Run not found');
    }
    const calls = await this.callsRepo.find({
      where: { agentRun: { id: run.id } },
      order: { stepNumber: 'ASC' },
    });
    return { run, calls };
  }
}

