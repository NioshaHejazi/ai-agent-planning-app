import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AgentRun } from './agent-run.entity';

@Entity({ name: 'tool_calls' })
export class ToolCall {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => AgentRun, (run) => run.toolCalls, { nullable: false })
  agentRun!: AgentRun;

  @Column({ type: 'int' })
  stepNumber!: number;

  @Column()
  toolName!: string;

  @Column({ type: 'jsonb' })
  input!: Record<string, unknown>;

  @Column({ type: 'jsonb' })
  output!: Record<string, unknown>;

  @CreateDateColumn()
  createdAt!: Date;
}

