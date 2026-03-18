import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Goal } from './goal.entity';
import { ToolCall } from './tool-call.entity';

export type AgentRunStatus = 'pending' | 'running' | 'completed' | 'failed';

@Entity({ name: 'agent_runs' })
export class AgentRun {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.agentRuns, { nullable: false })
  user!: User;

  @ManyToOne(() => Goal, (goal) => goal.agentRuns, { nullable: false })
  goal!: Goal;

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status!: AgentRunStatus;

  @Column({ type: 'timestamp', nullable: true })
  startedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  finishedAt!: Date | null;

  @Column({ type: 'text', nullable: true })
  summary!: string | null;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @OneToMany(() => ToolCall, (call) => call.agentRun)
  toolCalls!: ToolCall[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

