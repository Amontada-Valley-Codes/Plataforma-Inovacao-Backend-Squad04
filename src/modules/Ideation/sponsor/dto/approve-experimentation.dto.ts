import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { statusIdeia } from '@prisma/client';

export class ApproveExperimentationDto {
  @ApiProperty({ description: 'ID do Desafio', example: 'uuid-do-desafio' })
  @IsUUID()
  @IsNotEmpty()
  challengeId: string;

  @ApiProperty({ 
    description: 'Status da avaliação do Sponsor', 
    enum: ['APPROVED', 'REJECTED'],
    example: 'APPROVED' 
  })
  @IsEnum(['APPROVED', 'REJECTED'])
  status: statusIdeia;
  
  @ApiPropertyOptional({ description: 'Feedback do Sponsor', example: 'Viabilidade técnica confirmada.' })
  @IsString()
  @IsOptional()
  comment?: string;
}