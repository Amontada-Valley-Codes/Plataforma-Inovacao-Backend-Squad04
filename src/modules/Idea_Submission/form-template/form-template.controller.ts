import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FormTemplateService } from './form-template.service';
import { UpdateFormTemplateDto } from './dto/update-form-template.dto';
import { CreateFormTemplateDto } from 'src/modules/Idea_Submission/form-template/dto/create-form-template.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Form Template')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('form-templates')
export class FormTemplateController {
  constructor(private readonly service: FormTemplateService) { }

  @Post()
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Criar template de formulário',
    description:
      'Cria um novo template de formulário que pode conter múltiplas versões.',
  })
  @ApiBody({
    type: CreateFormTemplateDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Template criado com sucesso',
  })
  create(@Body() dto: CreateFormTemplateDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar templates de formulário',
    description:
      'Retorna todos os templates de formulário com suas versões.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de templates retornada com sucesso',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar template por ID',
    description:
      'Retorna um template de formulário específico, incluindo suas versões.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do template do formulário',
    example: 'uuid-do-template',
  })
  @ApiResponse({
    status: 200,
    description: 'Template encontrado com sucesso',
  })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Atualizar template de formulário',
    description:
      'Atualiza parcialmente os dados de um template de formulário.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do template do formulário',
    example: 'uuid-do-template',
  })
  @ApiBody({
    type: UpdateFormTemplateDto,
    examples: {
      example1: {
        summary: 'Atualizar template',
        value: {
          version: 'Formulário de Inscrição Atualizado',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Template atualizado com sucesso',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFormTemplateDto,
  ) {
    return this.service.update(id, dto);
  }


  // Não deve ser usado depois de um desafio ser criado
  @Delete(':id')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Excluir template de formulário',
    description:
      'Remove permanentemente um template de formulário.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do template do formulário',
    example: 'uuid-do-template',
  })
  @ApiResponse({
    status: 200,
    description: 'Template removido com sucesso',
  })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
