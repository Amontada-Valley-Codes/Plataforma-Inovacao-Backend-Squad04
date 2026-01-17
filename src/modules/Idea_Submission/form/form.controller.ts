import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';

import { FormService } from './form.service';
import { CreateFormDto } from './dto/create-form.dto';
import { UpdateFormDto } from './dto/update-form.dto';

@ApiTags('Forms')
@Controller('forms')
export class FormController {
  constructor(private readonly service: FormService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um novo formulário' })
  @ApiBody({ type: CreateFormDto })
  @ApiResponse({ status: 201, description: 'Formulário criado com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async create(@Body() dto: CreateFormDto) {
    return await this.service.create(dto.challengeId);
  }

  @Get()
  @ApiOperation({ summary: 'Buscar todos osformulário' })
  @ApiResponse({ status: 200, description: 'Formulário encontrado' })
  async findAll() {
    return await this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar formulário pelo ID' })
  @ApiParam({
    name: 'id',
    description: 'ID do formulário',
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @ApiResponse({ status: 200, description: 'Formulário encontrado' })
  @ApiResponse({ status: 404, description: 'Formulário não encontrado' })
  async find(@Param('id') id: string) {
    return await this.service.findById(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover formulário pelo ID' })
  @ApiParam({
    name: 'id',
    description: 'ID do formulário',
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @ApiResponse({ status: 200, description: 'Formulário removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Formulário não encontrado' })
  async delete(@Param('id') id: string) {
    return await this.service.delete(id);
  }
}
