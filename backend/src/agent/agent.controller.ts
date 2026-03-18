import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AgentService } from './agent.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface AuthenticatedRequest extends Request {
  user: { userId: string; email: string };
}

@ApiTags('agent')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post('runs/goal/:goalId')
  startRunForGoal(@Req() req: AuthenticatedRequest, @Param('goalId') goalId: string) {
    return this.agentService.startRun({
      userId: req.user.userId,
      goalId,
    });
  }

  @Get('runs/:id')
  getRun(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.agentService.getRunForUser(req.user.userId, id);
  }

  @Get('runs/:id/trace')
  getTrace(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.agentService.getTraceForUser(req.user.userId, id);
  }
}

