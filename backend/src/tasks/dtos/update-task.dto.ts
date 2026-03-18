import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { TaskStatus } from '../../entities/task.entity';

export class UpdateTaskDto {
  @ApiPropertyOptional({ enum: ['pending', 'in_progress', 'blocked', 'completed'] })
  @IsOptional()
  @IsEnum(['pending', 'in_progress', 'blocked', 'completed'])
  status?: TaskStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

