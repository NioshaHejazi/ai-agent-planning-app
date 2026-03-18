import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  description!: string;

  @ApiProperty({ required: false, description: 'JSON constraints (time, deadlines, etc.)' })
  @IsOptional()
  constraints?: Record<string, unknown>;
}

