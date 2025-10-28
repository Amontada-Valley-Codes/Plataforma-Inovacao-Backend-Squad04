import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) { }

  @Post(':id')
  @Roles('EVALUATOR', 'MANAGER')
  @ApiOperation({ summary: 'Cria uma nova tag' })
  @ApiParam({
    name: 'id', type: String, description: 'ID do desafio ao qual a tag será vinculada durante a criação da ideação',
    example: 'b7f46e2a-8a2a-4f2d-9b32-6a8f4c5d9f1a'
  })
  @ApiResponse({ status: 201, description: 'Tag criada com sucesso' })
  create(@Body() dto: CreateTagDto, @CurrentUser() users: { userId: string }, @Param('id') id: string) {
    return this.tagsService.create(dto, id, users.userId);
  }

  @Get(':id/challenge')
  @Roles('EVALUATOR', 'MANAGER')
  @ApiOperation({ summary: 'Listar tags de um desafio', description: 'Retorna todas as tags associadas a um desafio específico com base no ID informado.', })
  @ApiParam({ name: 'id', type: String, description: 'ID do desafio cujas tags serão listadas', example: 'b7f46e2a-8a2a-4f2d-9b32-6a8f4c5d9f1a', })
  @ApiResponse({ status: 200, description: 'Lista retornada com sucesso' })
  findAll(@Param('id') id: string) {
    return this.tagsService.findAll(id);
  }

  @Get(':id')
  @Roles('EVALUATOR', 'MANAGER')
  @ApiOperation({ summary: 'Buscar tag por ID', description: 'Retorna os detalhes de uma tag específica a partir do seu ID.', })
  @ApiParam({ name: 'id', type: String, description: 'ID da tag que será buscada', example: 'c9d51a2b-7f8e-4a1f-9a10-8c4b3d2f1e7b', })
  @ApiResponse({ status: 200, description: 'Tag encontrada' })
  findOne(@Param('id') id: string) {
    return this.tagsService.findOne(id);
  }

  @Put(':id')
  @Roles('EVALUATOR', 'MANAGER')
  @ApiOperation({ summary: 'Atualizar uma tag', description: 'Permite editar o nome de uma tag existente.', })
  @ApiParam({ name: 'id', type: String, description: 'ID da tag que será atualizada', example: 'a5f7c0d9-12b8-4b5f-90d1-6f2d3b4a5e9c', })
  update(@Param('id') id: string, @Body() dto: UpdateTagDto, @CurrentUser() users: { userId: string }) {
    return this.tagsService.update(id, dto, users.userId);
  }

  @Delete(':id')
  @Roles('EVALUATOR', 'MANAGER')
  @ApiOperation({ summary: 'Remover uma tag', description: 'Exclui uma tag do sistema, garantindo que apenas usuários autorizados possam realizar a operação.' })
  @ApiParam({ name: 'id', type: String, description: 'ID da tag que será removida', example: 'e1c2d3f4-5678-49ab-90cd-1a2b3c4d5e6f' })
  remove(@Param('id') id: string, @CurrentUser() user: { userId: string; type_user: string; enterpriseId: string }) {
    return this.tagsService.remove(id, user);
  }
}
