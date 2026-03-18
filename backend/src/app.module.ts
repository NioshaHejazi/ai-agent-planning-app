import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { GoalsModule } from './goals/goals.module';
import { TasksModule } from './tasks/tasks.module';
import { AgentModule } from './agent/agent.module';
import { LoggingModule } from './logging/logging.module';
import { User } from './entities/user.entity';
import { Goal } from './entities/goal.entity';
import { Task } from './entities/task.entity';
import { AgentRun } from './entities/agent-run.entity';
import { ToolCall } from './entities/tool-call.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'ai_agent_planner',
        entities: [User, Goal, Task, AgentRun, ToolCall],
        synchronize: false,
      }),
    }),
    AuthModule,
    UsersModule,
    GoalsModule,
    TasksModule,
    AgentModule,
    LoggingModule,
  ],
})
export class AppModule {}
