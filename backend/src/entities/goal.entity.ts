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
import { Task } from './task.entity';
import { AgentRun } from './agent-run.entity';

export type GoalStatus = 'draft' | 'planning' | 'planned' | 'in_progress' | 'completed';

@Entity({ name: 'goals' })
export class Goal {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.goals, { nullable: false })
  user!: User;

  @Column()
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'jsonb', nullable: true })
  constraints!: Record<string, unknown> | null;

  @Column({ type: 'varchar', length: 32, default: 'draft' })
  status!: GoalStatus;

  @OneToMany(() => Task, (task) => task.goal)
  tasks!: Task[];

  @OneToMany(() => AgentRun, (run) => run.goal)
  agentRuns!: AgentRun[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

