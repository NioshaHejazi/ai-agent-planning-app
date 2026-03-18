import { Controller, Get, Post, Patch, Delete, Query, Param, Body, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';

interface AuthenticatedRequest extends Request {
  user: { userId: string; email: string };
}

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  listTasks(
    @Req() req: AuthenticatedRequest,
    @Query('goalId') goalId?: string,
    @Query('status') status?: string,
  ) {
    return this.tasksService.listForUser(req.user.userId, goalId, status);
  }

  @Post()
  createTask(@Req() req: AuthenticatedRequest, @Body() dto: CreateTaskDto) {
    return this.tasksService.createForUser(req.user.userId, dto);
  }

  @Patch(':id')
  updateTask(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateForUser(req.user.userId, id, dto);
  }

  @Delete(':id')
  async deleteTask(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    await this.tasksService.deleteForUser(req.user.userId, id);
    return { success: true };
  }
}

