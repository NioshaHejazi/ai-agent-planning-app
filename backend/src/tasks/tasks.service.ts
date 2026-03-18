import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { Goal } from '../entities/goal.entity';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly tasksRepo: Repository<Task>,
    @InjectRepository(Goal) private readonly goalsRepo: Repository<Goal>,
  ) {}

  async listForUser(userId: string, goalId?: string, status?: string): Promise<Task[]> {
    const qb = this.tasksRepo
      .createQueryBuilder('task')
      .innerJoinAndSelect('task.goal', 'goal')
      .innerJoin('goal.user', 'user')
      .where('user.id = :userId', { userId });

    if (goalId) {
      qb.andWhere('goal.id = :goalId', { goalId });
    }
    if (status) {
      qb.andWhere('task.status = :status', { status });
    }

    return qb.orderBy('task.createdAt', 'DESC').getMany();
  }

  async createForUser(userId: string, dto: CreateTaskDto): Promise<Task> {
    const goal = await this.goalsRepo.findOne({
      where: { id: dto.goalId, user: { id: userId } },
    });
    if (!goal) {
      throw new NotFoundException('Goal not found for this user');
    }
    const task = this.tasksRepo.create({
      goal,
      title: dto.title,
      description: dto.description ?? null,
    });
    return this.tasksRepo.save(task);
  }

  async updateForUser(userId: string, id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.tasksRepo.findOne({
      where: { id },
      relations: ['goal', 'goal.user'],
    });
    if (!task || task.goal.user.id !== userId) {
      throw new NotFoundException('Task not found');
    }
    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    if (dto.status !== undefined) task.status = dto.status;
    return this.tasksRepo.save(task);
  }

  async deleteForUser(userId: string, id: string): Promise<void> {
    const task = await this.tasksRepo.findOne({
      where: { id },
      relations: ['goal', 'goal.user'],
    });
    if (!task || task.goal.user.id !== userId) {
      throw new NotFoundException('Task not found');
    }
    await this.tasksRepo.remove(task);
  }
}

