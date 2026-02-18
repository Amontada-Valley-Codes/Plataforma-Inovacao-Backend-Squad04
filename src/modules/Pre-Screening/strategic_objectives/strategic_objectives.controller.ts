import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { StrategicObjectivesService } from './strategic_objectives.service';
import { CreateStrategicObjectiveDto } from './dto/create-strategic-objective.dto';
import { UpdateStrategicObjectiveDto } from './dto/update-strategic-objective.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Strategic Objectives')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('strategic-objectives')
export class StrategicObjectivesController {
  constructor(private readonly service: StrategicObjectivesService) { }

  @Post()
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
  @ApiOperation({
    summary: 'Criar um objetivo estratégico',
    description: 'Cria um novo objetivo estratégico baseado em texto.',
  })
  @ApiBody({ type: CreateStrategicObjectiveDto })
  @ApiResponse({
    status: 201,
    description: 'Objetivo estratégico criado com sucesso.',
  })
  create(@Body() dto: CreateStrategicObjectiveDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar objetivos estratégicos',
    description: 'Retorna todos os objetivos estratégicos cadastrados.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de objetivos estratégicos.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar objetivo estratégico por ID',
    description: 'Retorna um objetivo estratégico específico.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do objetivo estratégico',
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @ApiResponse({
    status: 200,
    description: 'Objetivo estratégico encontrado.',
  })
  @ApiResponse({
    status: 404,
    description: 'Objetivo estratégico não encontrado.',
  })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
  @ApiOperation({
    summary: 'Atualizar objetivo estratégico',
    description: 'Atualiza os dados de um objetivo estratégico.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do objetivo estratégico',
  })
  @ApiBody({ type: UpdateStrategicObjectiveDto })
  @ApiResponse({
    status: 200,
    description: 'Objetivo estratégico atualizado com sucesso.',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStrategicObjectiveDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles('TRANSFORMATION_OFFICE', 'MANAGER')
  @ApiOperation({
    summary: 'Remover objetivo estratégico',
    description: 'Remove um objetivo estratégico pelo ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do objetivo estratégico',
  })
  @ApiResponse({
    status: 200,
    description: 'Objetivo estratégico removido com sucesso.',
  })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}