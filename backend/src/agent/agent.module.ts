import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentRun } from '../entities/agent-run.entity';
import { ToolCall } from '../entities/tool-call.entity';
import { Goal } from '../entities/goal.entity';
import { Task } from '../entities/task.entity';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { LlmService } from './llm.service';

@Module({
  imports: [TypeOrmModule.forFeature([AgentRun, ToolCall, Goal, Task])],
  controllers: [AgentController],
  providers: [AgentService, LlmService],
})
export class AgentModule {}

