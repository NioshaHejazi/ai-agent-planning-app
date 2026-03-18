import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Goal } from '../entities/goal.entity';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { CreateGoalDto } from './dtos/create-goal.dto';

@Injectable()
export class GoalsService {
  constructor(
    @InjectRepository(Goal) private readonly goalsRepo: Repository<Goal>,
    @InjectRepository(Task) private readonly tasksRepo: Repository<Task>,
  ) {}

  async createForUser(userId: string, dto: CreateGoalDto): Promise<Goal> {
    const userRef = { id: userId } as User;
    const goal = this.goalsRepo.create({
      user: userRef,
      title: dto.title,
      description: dto.description,
      constraints: dto.constraints ?? null,
      status: 'draft',
    });
    return this.goalsRepo.save(goal);
  }

  async listForUser(userId: string): Promise<Goal[]> {
    return this.goalsRepo.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      relations: ['tasks'],
    });
  }

  async getForUser(userId: string, goalId: string): Promise<Goal> {
    const goal = await this.goalsRepo.findOne({
      where: { id: goalId, user: { id: userId } },
      relations: ['tasks'],
    });
    if (!goal) {
      throw new NotFoundException('Goal not found');
    }
    return goal;
  }
}

