import { Controller, Param, Post, Get, Delete, UseGuards, Body, Patch } from '@nestjs/common';
import { DetailedScreeningService } from './detailed_screening.service';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { typeUser } from '@prisma/client';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { UpdateIceScoreDto } from './dto/update-score-ice.dto';
import { Roles } from 'src/Common/decorators/roles.decorator';
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('detailed-screening')
export class DetailedScreeningController {
  constructor(private readonly detailedScreeningService: DetailedScreeningService) { }

  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiOperation({
    summary: 'Inicializar triagem detalhada',
    description:
      'Inicializa uma triagem detalhada associada a um desafio. ' +
      'Este endpoint cria apenas o registro base (ID), que será utilizado ' +
      'para vinculação com os demais módulos da triagem detalhada.'
  })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    example: 'a3f1c9b2-12ab-4d9e-b123-9c2f12345678'
  })
  @ApiResponse({
    status: 201, description: 'Triagem detalhada inicializada com sucesso.', schema: {
      example: {
        "id": "50da8457-7252-4fbd-9b3c-4897add45aba"
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
  @ApiResponse({ status: 409, description: 'Triagem detalhada já existente para este desafio.' })
  @Post('/:challengeId')
  async create(@Param('challengeId') challengeId: string, @CurrentUser() users: { enterpriseId: string }) {
    return this.detailedScreeningService.create(challengeId, users.enterpriseId)
  }

  @ApiOperation({
    summary: 'Buscar triagem detalhada pelo ID do seu desafio',
    description:
      'Retorna a triagem detalhada associada a um desafio, ' +
      'permitindo o acesso aos módulos já vinculados.'
  })
   @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    example: 'a3f1c9b2-12ab-4d9e-b123-9c2f12345678'
  })
  @ApiResponse({ status: 200, description: 'Triagem detalhada retornada com sucesso.' })
  @ApiResponse({ status: 404, description: 'Triagem detalhada não encontrada.' })
  @Get('/:challengeId')
  async get(@Param('challengeId') challengeId: string, @CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
    return this.detailedScreeningService.return(challengeId, users.enterpriseId, users.type_user)
  }

  @ApiOperation({
    summary: 'Listar triagens detalhadas',
    description:
      'ADMINISTRADOR: retorna todas as triagens detalhadas.\n' +
      'USUÁRIO COMUM: retorna apenas as triagens da empresa vinculada ao usuário.',
  })
  @ApiResponse({ status: 200, description: 'Lista de triagens detalhadas retornada com sucesso.' })
  @ApiResponse({ status: 403, description: 'Acesso negado.' })
  @Get()
  async findAll(@CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
    return this.detailedScreeningService.findAll(users.enterpriseId, users.type_user)
  }

  
  @Patch('/:challengeId/scoreICE')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiParam({ name: 'challengeId', description: 'ID único (UUID) do desafio', example: 'd290f1ee-6c54-4b01-90e6-d701748f0851', type: String, })
  @ApiOperation({ summary: 'Atualizar Score ICE de um desafio' })
  @ApiResponse({ status: 200, description: 'Score calculado e atualizado com sucesso.' })
  async updateScore(@Param('challengeId') challengeId: string, @Body() dto: UpdateIceScoreDto) {
    return this.detailedScreeningService.calculateIceScore(challengeId, dto);
  }
  
  @Delete('/:id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiOperation({
    summary: 'Deletar triagem detalhada completa',
    description: 'Remove permanentemente uma triagem detalhada pelo seu ID único.'
  })
  @ApiParam({ name: 'id', description: 'ID da triagem detalhada', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ status: 204, description: 'triagem removida com sucesso.' })
  @ApiResponse({ status: 404, description: 'triagem não encontrada.' })
  async delete(@Param('id') id: string) {
    return this.detailedScreeningService.deleteScreening(id)
  }


}

