import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) { }

  @Post(':id')
  @ApiOperation({ summary: 'Cria uma nova tag' })
  @ApiResponse({ status: 201, description: 'Tag criada com sucesso' })
  create(@Body() dto: CreateTagDto, @CurrentUser() users: { userId: string }, @Param('id') id: string) {
    return this.tagsService.create(dto, id, users.userId);
  }

  @Get(':id/challenge')
  @ApiOperation({ summary: 'Lista todas as tags' })
  @ApiResponse({ status: 200, description: 'Lista retornada com sucesso' })
  findAll(@Param('id') id: string) {
    return this.tagsService.findAll(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca uma tag pelo ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, description: 'Tag encontrada' })
  findOne(@Param('id') id: string) {
    return this.tagsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualiza uma tag' })
  @ApiParam({ name: 'id', type: String })
  update(@Param('id') id: string, @Body() dto: UpdateTagDto, @CurrentUser() users: { userId: string }) {
    return this.tagsService.update(id, dto, users.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma tag' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string, @CurrentUser() user: { userId: string; type_user: string; enterpriseId: string }) {
    return this.tagsService.remove(id, user);
  }
}
