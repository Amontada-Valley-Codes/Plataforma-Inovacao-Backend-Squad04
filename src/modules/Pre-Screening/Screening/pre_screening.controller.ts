import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Put, Query, BadRequestException } from '@nestjs/common';
import { PreScreeningService } from './pre_screening.service';
import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { ChallengeArea } from '@prisma/client';

@Controller('pre-screening')
export class PreScreeningController {
  constructor(private readonly preScreeningService: PreScreeningService) { }

  //*Criar uma pré-triagem para aquele desafio/ideia
  @Post(':challengeId')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @ApiBearerAuth()
  // @Roles('COLLABORATOR', 'MANAGER')
  @ApiOperation({ summary: 'Criar pré-triagem para um desafio' })
  @ApiParam({ name: 'challengeId', example: 'uuid-do-desafio' })
  @ApiBody({ type: CreatePreScreeningDto })
  @ApiResponse({
    status: 201,
    description: 'Pré-triagem criada com sucesso.',
    schema: {
      example: {
        id: 'c1b2a3d4-1234-4a2b-9f77-abc123456789',
        challengeId: '9a8b7c6d-4321-4f2a-8e99-def987654321',
        alignmentJustification:
          'O desafio está alinhado ao planejamento estratégico da organização.',
        strategicRelevance: 'HIGH',
        notes: 'Avaliação inicial positiva.',
        createdAt: '2026-01-10T18:00:00.000Z',
        updatedAt: '2026-01-10T18:00:00.000Z',
      },
    },
  })
  async create(@Body() dto: CreatePreScreeningDto, @Param('challengeId') challengeId: string) {
    return this.preScreeningService.createPreScreening(dto, challengeId)
  }

  @Get('challenge/:challengeId')
  @ApiParam({ name: 'challengeId', example: 'uuid-do-desafio' })
  @ApiOperation({ summary: 'Buscar pré-triagem por desafio' })
  @ApiResponse({
    status: 200,
    description: 'Pré-triagem encontrada com sucesso.',
    schema: {
      example: {
        id: 'uuid',
        challengeId: 'uuid',
        alignmentJustification: 'Texto...',
        strategicRelevance: 'MEDIUM',
        notes: null,
        createdAt: '2026-01-10T18:00:00.000Z',
        updatedAt: '2026-01-10T18:00:00.000Z',
      },
    },
  })
  findByChallenge(
    @Param('challengeId') challengeId: string,
  ) {
    return this.preScreeningService.findByChallenge(challengeId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar pré-triagem' })
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @ApiBearerAuth()
  // @Roles('COLLABORATOR', 'MANAGER')
  @ApiParam({ name: 'id', example: 'uuid-da-preTriagem-do-desafio' })
  @ApiResponse({
    status: 200,
    description: 'Pré-triagem atualizada com sucesso.',
    schema: {
      example: {
        id: 'uuid',
        alignmentJustification: 'Texto atualizado...',
        strategicRelevance: 'HIGH',
        notes: 'Atualizado após nova análise.',
        updatedAt: '2026-01-10T19:00:00.000Z',
      },
    },
  })
  async put(@Body() dto: UpdatePreScreeningDto, @Param('id') id: string) {
    return this.preScreeningService.updatePreScreening(dto, id)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover pré-triagem' })
  @ApiParam({ name: 'id', example: 'uuid-da-preTriagem-do-desafio' })
  @ApiResponse({
    status: 200,
    description: 'Pré-triagem deletada com sucesso.',
    schema: {
      example: {
        id: 'c1b2a3d4-1234-4a2b-9f77-abc123456789',
        challengeId: '9a8b7c6d-4321-4f2a-8e99-def987654321',
        alignmentJustification:
          'O desafio está alinhado ao planejamento estratégico da organização.',
        strategicRelevance: 'HIGH',
        notes: 'Avaliação inicial positiva.',
        createdAt: '2026-01-10T18:00:00.000Z',
        updatedAt: '2026-01-10T18:00:00.000Z',
      },
    },
  })
  remove(@Param('id') id: string) {
    return this.preScreeningService.remove(id);
  }

}
