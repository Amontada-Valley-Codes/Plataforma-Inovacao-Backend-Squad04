import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { MvpCanvasService } from './mvp_canvas.service';
import { CreateMvpCanvasDto } from './dto/create-mvp_canva.dto';
import { UpdateMvpCanvasDto } from './dto/update-mvp_canva.dto';

@ApiTags('MVP Canvas')
@Controller('mvp-canvas')
export class MvpCanvasController {
  constructor(private readonly service: MvpCanvasService) { }

  @Post(':challengeId')
  @ApiOperation({
    summary: 'Criar MVP Canvas',
    description: 'Cria um MVP Canvas com seus KPIs vinculados ao desafio',
  })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    type: String,
  })
  @ApiBody({ type: CreateMvpCanvasDto })
  @ApiResponse({ status: 201, description: 'MVP Canvas criado com sucesso' })
  async create(
    @Param('challengeId') challengeId: string,
    @Body() dto: CreateMvpCanvasDto,
  ) {
    return await this.service.create(challengeId, dto);
  }


  @Get()
  @ApiOperation({
    summary: 'Listar MVP Canvas',
    description: 'Lista todos os MVP Canvas cadastrados',
  })
  @ApiResponse({ status: 200, description: 'Lista de MVP Canvas' })
  async findAll() {
    return await this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar MVP Canvas por ID',
    description: 'Retorna um MVP Canvas específico pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do MVP Canvas',
    example: 'a3f1b7d2-1234-4e89-9a12-abcdef123456',
  })
  @ApiResponse({ status: 200, description: 'MVP Canvas encontrado' })
  @ApiResponse({ status: 404, description: 'MVP Canvas não encontrado' })
  async findOne(@Param('id') id: string) {
    return await this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Atualizar MVP Canvas',
    description: 'Atualiza os dados de um MVP Canvas existente',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do MVP Canvas',
  })
  @ApiBody({ type: UpdateMvpCanvasDto })
  @ApiResponse({ status: 200, description: 'MVP Canvas atualizado com sucesso' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMvpCanvasDto,
  ) {
    return await this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Remover MVP Canvas',
    description: 'Remove um MVP Canvas pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do MVP Canvas',
  })
  @ApiResponse({ status: 200, description: 'MVP Canvas removido com sucesso' })
  async remove(@Param('id') id: string) {
    return await this.service.remove(id);
  }
}
