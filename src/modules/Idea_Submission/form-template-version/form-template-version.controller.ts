import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { FormTemplateVersionService } from './form-template-version.service';
import { CreateFormTemplateVersionDto } from './dto/create-form-template-version.dto';

@ApiTags('Form Template Version')
@Controller('form-template-versions')
export class FormTemplateVersionController {
  constructor(private readonly service: FormTemplateVersionService) { }

  @Post()
  @ApiOperation({
    summary: 'Criar uma versão do formulário',
    description:
      'Cria uma nova versão de um template de formulário.',
  })
  @ApiBody({
    type: CreateFormTemplateVersionDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Versão do formulário criada com sucesso',
  })
  create(@Body() templateId: CreateFormTemplateVersionDto) {
    return this.service.create(templateId.templateId);
  }

  @Get('template/:templateId')
  @ApiOperation({
    summary: 'Listar versões de um template',
    description:
      'Retorna todas as versões de um template de formulário, incluindo suas perguntas.',
  })
  @ApiParam({
    name: 'templateId',
    description: 'ID do template do formulário',
    example: 'uuid-do-template',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de versões retornada com sucesso',
  })
  findByTemplate(@Param('templateId') templateId: string) {
    return this.service.findByTemplate(templateId);
  }

  @Patch(':id/activate')
  @ApiOperation({
    summary: 'Ativar versão do formulário',
    description:
      'Marca uma versão do formulário como ativa.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID da versão do formulário',
    example: 'uuid-da-versao',
  })
  @ApiResponse({
    status: 200,
    description: 'Versão ativada com sucesso',
  })
  activate(@Param('id') id: string) {
    return this.service.activate(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({
    summary: 'Desativar versão do formulário',
    description:
      'Marca uma versão do formulário como inativa.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID da versão do formulário',
    example: 'uuid-da-versao',
  })
  @ApiResponse({
    status: 200,
    description: 'Versão desativada com sucesso',
  })
  deactivate(@Param('id') id: string) {
    return this.service.deactivate(id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Excluir versão do formulário',
    description:
      'Remove permanentemente uma versão do formulário.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID da versão do formulário',
    example: 'uuid-da-versao',
  })
  @ApiResponse({
    status: 200,
    description: 'Versão removida com sucesso',
  })
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
