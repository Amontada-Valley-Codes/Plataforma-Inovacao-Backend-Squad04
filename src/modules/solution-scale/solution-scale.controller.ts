import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';
import { SolutionScaleService } from './solution-scale.service';
import { CreateSolutionScaleDto } from './dto/create-solution-scale.dto';
import { UpdateSolutionScaleDto } from './dto/update-solution-scale.dto';
import { UpdateRolloutDto } from './dto/update-rollout.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';

@ApiTags('Solution Scale')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('solution-scale')
export class SolutionScaleController {
  constructor(private readonly service: SolutionScaleService) { }

  @Post(':challengeId')
  @ApiOperation({ summary: 'Criar escala da solução para um Challenge' })
  @ApiParam({ name: 'challengeId', description: 'ID do Challenge' })
  @ApiBody({ type: CreateSolutionScaleDto })
  @ApiResponse({ status: 201, description: 'Escala criada com sucesso' })
  @ApiResponse({ status: 404, description: 'Challenge não encontrado' })
  @ApiResponse({ status: 409, description: 'Escala já existente para este Challenge' })
  create(
    @Param('challengeId') challengeId: string,
    @Body() dto: CreateSolutionScaleDto,
  ) {
    return this.service.create(challengeId, dto);
  }

  @Patch(':id/rollout')
  @ApiOperation({ summary: 'Atualizar plano de rollout e stakeholders' })
  @ApiParam({ name: 'id', description: 'ID da SolutionScale' })
  @ApiBody({ type: UpdateRolloutDto })
  @ApiResponse({ status: 200, description: 'Rollout atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Escala não encontrada' })
  updateRollout(
    @Param('id') id: string,
    @Body() dto: UpdateRolloutDto,
  ) {
    return this.service.updateRolloutPlan(id, dto);
  }

  @Patch(':id/executive-summary')
  @ApiOperation({ summary: 'Atualizar Executive Summary' })
  @ApiParam({ name: 'id', description: 'ID da SolutionScale' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        executiveSummary: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Executive Summary atualizado' })
  updateExecutiveSummary(
    @Param('id') id: string,
    @Body('executiveSummary') executiveSummary: string,
  ) {
    return this.service.updateExecutiveSummary(id, executiveSummary);
  }

  @Get('stakeholders/:challengeId')
  @ApiOperation({
    summary: 'Listar possíveis stakeholders de um Challenge',
    description:
      'Retorna os usuários envolvidos no histórico do Challenge, podendo ser utilizados como stakeholders.',
  })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do Challenge',
    example: 'b3f7e8c2-3b91-4f2e-8c55-7e7b2b1a1111',
  })
  @ApiOkResponse({
    description: 'Lista de usuários encontrados no histórico do Challenge',
    schema: {
      example: [
        {
          id: 'history-id-1',
          challengeId: 'challenge-id',
          user: {
            id: 'user-id-1',
            name: 'João Silva',
            email: 'joao@email.com',
            type_user: 'MANAGER',
          },
        },
      ],
    },
  })
  async stakeholders(
    @Param('challengeId') challengeId: string,
  ) {
    return this.service.stakeholders(challengeId);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas as escalas' })
  @ApiResponse({ status: 200, description: 'Lista retornada com sucesso' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar escala por ID' })
  @ApiParam({ name: 'id', description: 'ID da SolutionScale' })
  @ApiResponse({ status: 200, description: 'Escala encontrada' })
  @ApiResponse({ status: 404, description: 'Escala não encontrada' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get('challenge/:challengeId')
  @ApiOperation({ summary: 'Buscar escala pelo ID do Challenge' })
  @ApiParam({ name: 'challengeId', description: 'ID do Challenge' })
  @ApiResponse({ status: 200, description: 'Escala encontrada' })
  @ApiResponse({ status: 404, description: 'Escala não encontrada' })
  findByChallenge(@Param('challengeId') challengeId: string) {
    return this.service.findByChallenge(challengeId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar escala completa' })
  @ApiParam({ name: 'id', description: 'ID da SolutionScale' })
  @ApiBody({ type: UpdateSolutionScaleDto })
  @ApiResponse({ status: 200, description: 'Escala atualizada com sucesso' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSolutionScaleDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover escala da solução' })
  @ApiParam({ name: 'id', description: 'ID da SolutionScale' })
  @ApiResponse({ status: 200, description: 'Escala removida com sucesso' })
  @ApiResponse({ status: 404, description: 'Escala não encontrada' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
