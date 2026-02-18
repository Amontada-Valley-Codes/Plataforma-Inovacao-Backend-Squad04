import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiOkResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FormTemplateVersionService } from './form-template-version.service';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Form Template Version')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('form-template-versions')
export class FormTemplateVersionController {
  constructor(private readonly service: FormTemplateVersionService) { }

  @Post(':templateId')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Criar uma versão do formulário',
    description:
      'Cria uma nova versão de um template de formulário.',
  })
  @ApiParam({
    name: 'templateId',
    description: 'ID da versão do formulário',
    example: 'uuid-da-versao',
  })
  @ApiResponse({
    status: 201,
    description: 'Versão do formulário criada com sucesso',
  })
  async create(@Param("templateId") id: string) {
    return this.service.create(id);
  }

  @Get('latest-active')
  @ApiOperation({
    summary: 'Buscar a versão ativa mais recente do formulário',
    description: `
Retorna a versão mais recente do formulário que esteja marcada como ativa
(isActive = true), considerando todas as versões existentes.

A versão retornada é aquela com o maior número de versão.
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'Versão ativa mais recente encontrada com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Nenhuma versão ativa encontrada',
  })
  async findLatestActive() {
    return await this.service.findLatestActive();
  }

  @Get(':challengeId')
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    example: 'uuid-do-desafio',
  })
  @ApiOperation({
    summary: 'Listar versões ativas do formulário',
    description: 'Retorna todas as versões de formulário que estão marcadas como ativas (isActive = true).',
  })
  @ApiOkResponse({
    description: 'Lista de versões ativas encontradas com sucesso',
    isArray: true,
  })
  async findAllTrue(@Param('challengeId') id: string) {
    return this.service.findAllTrue(id);
  }

  @Put(':id/activate')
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

  @Put(':id/deactivate')
  @Roles('MANAGER', 'INNOVATION_TEAM')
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
  @Roles('MANAGER', 'INNOVATION_TEAM')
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
