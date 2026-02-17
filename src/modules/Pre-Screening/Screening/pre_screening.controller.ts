import { Controller, Get, Post, Body, Param, Delete, UseGuards, Put } from '@nestjs/common';
import { PreScreeningService } from './pre_screening.service';
import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { CreatePreScreeningDecisionDto } from './dto/create-pre_screeningDecision.dto';
import { Roles } from 'src/Common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('pre-screening')
export class PreScreeningController {
  constructor(private readonly preScreeningService: PreScreeningService) { }

  //*Criar uma pré-triagem para aquele desafio/ideia
  @Post(':challengeId')
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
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
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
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
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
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

  @Post(':id/pre-screening/decision')
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
  @ApiOperation({
    summary: 'Registrar decisão da pré-triagem', description: `
Registra a decisão do Escritório de Transformação durante a etapa de Pré-Triagem
e atualiza o status do desafio conforme as regras de negócio.

Regras de negócio:
- Esta operação é válida apenas para a etapa de Pré-Triagem.
- São permitidas apenas as decisões:
  • DISAPPROVE  
  • CHANGES_REQUESTED
- Ao registrar a decisão, o sistema executa uma transação atômica:
  • Cria o registro da decisão com status, justificativa, usuário e data.
  • Atualiza o status do desafio conforme a decisão tomada:
    - DISAPPROVE → status do desafio é atualizado para DISAPPROVE, impedindo o avanço no funil.
    - CHANGES_REQUESTED → status do desafio retorna para GENERATION, permitindo ajustes pelo proponente.
- Caso qualquer etapa falhe, nenhuma alteração é persistida.
`})
  @ApiParam({ name: 'id', description: 'ID do desafio', example: 'b2c9e7e4-8c1a-4f1e-9c77-3e5f4a6c2c1a' })
  @ApiResponse({ status: 200, description: 'Decisão registrada e status do desafio atualizado' })
  @ApiResponse({ status: 400, description: 'Regra de negócio violada' })
  @ApiResponse({ status: 404, description: 'Desafio não encontrado' })
  async preScreeningDecision(@Param('id') challengeId: string, @Body() dto: CreatePreScreeningDecisionDto, @CurrentUser() users: { userId: string, enterpriseId: string }) {
    // console.log(users)
    return this.preScreeningService.preScreeningDecision(challengeId, dto, users.userId, users.enterpriseId)
  }


  @Get(':id/pre-screening/justifications')
  @ApiOperation({
    summary: 'Buscar justificativas da pré-triagem',
    description:
      'Retorna o histórico de decisões da pré-triagem (status, justificativa, usuário e data) de um desafio.'
  })
  @ApiParam({ name: 'id', description: 'ID do desafio', example: '7ef9cb59-e03f-4661-9335-87b0f5e2fdeb' })
  @ApiResponse({
    status: 200, description: 'Justificativas da pré-triagem retornadas com sucesso',
    schema: {
      example: {
        "id": "83224a90-4ded-4137-b64c-50f79cf83166",
        "status": "DISAPPROVE",
        "justification": "A ideia não está alinhada à estratégia atual da organização.",
        "createdAt": "2026-02-13T19:18:01.942Z",
        "users": {
          "name": "Gestor",
          "email": "gestorX@gmail.com"
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Desafio não encontrado' })
  async getPreScreeningJustifications(@Param('id') challengeId: string) {
    return this.preScreeningService.getPreScreeningJustifications(challengeId)
  }
}
