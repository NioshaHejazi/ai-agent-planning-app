import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Goal } from './goal.entity';

export type TaskStatus = 'pending' | 'in_progress' | 'blocked' | 'completed';

@Entity({ name: 'tasks' })
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Goal, (goal) => goal.tasks, { nullable: false })
  goal!: Goal;

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status!: TaskStatus;

  @Column({ type: 'int', default: 0 })
  priority!: number;

  @Column({ type: 'timestamp', nullable: true })
  dueDate!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

