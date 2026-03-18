import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GoalsService } from './goals.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateGoalDto } from './dtos/create-goal.dto';

interface AuthenticatedRequest extends Request {
  user: { userId: string; email: string };
}

@ApiTags('goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Post()
  createGoal(@Req() req: AuthenticatedRequest, @Body() dto: CreateGoalDto) {
    return this.goalsService.createForUser(req.user.userId, dto);
  }

  @Get()
  listGoals(@Req() req: AuthenticatedRequest) {
    return this.goalsService.listForUser(req.user.userId);
  }

  @Get(':id')
  getGoal(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.goalsService.getForUser(req.user.userId, id);
  }
}

