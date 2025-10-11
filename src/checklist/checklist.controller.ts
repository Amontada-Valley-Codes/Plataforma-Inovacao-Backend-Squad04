import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ChecklistService } from './checklist.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CreateChecklistItemDto } from './dto/create_checklist.dto';
import { UpdateChecklistDto } from './dto/update_checklist.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { typeUser } from '@prisma/client';
import { Roles } from 'src/decorators/roles.decorator';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('checklist')
export class ChecklistController {
    constructor(private readonly checklistService: ChecklistService) { }

    @Post(':id')
    @Roles(typeUser.MANAGER)
    @ApiOperation({
        summary: 'Criar um novo item de checklist', description:
            'Cria um novo item de checklist vinculado a um desafio existente. O usuário precisa pertencer à empresa do desafio.',
    })
    @ApiParam({ name: 'id', description: 'ID do desafio (Challenge) ao qual o checklist pertence', example: '1e5b7c9a-1234-4f67-8d90-abcdef123456', })
    @ApiResponse({ status: 201, description: 'Checklist criado com sucesso.' })
    @ApiResponse({ status: 403, description: 'Usuário não pertence à empresa do desafio.', })
    @ApiResponse({ status: 404, description: 'Desafio ou usuário não encontrado.', })
    @ApiBody({ type: CreateChecklistItemDto })
    async create(@Body() dto: CreateChecklistItemDto, @Param('id') idChallenge: string, @CurrentUser() user: { userId: string }) {
        return this.checklistService.createChecklistItem(idChallenge, dto, user.userId)
    }

    @Get(':id')
    @ApiOperation({ summary: 'Listar checklist de um desafio', description: 'Retorna todos os itens de checklist associados a um desafio específico.', })
    @ApiParam({ name: 'id', description: 'ID do desafio (Challenge)', example: '1e5b7c9a-1234-4f67-8d90-abcdef123456', })
    @ApiResponse({ status: 200, description: 'Checklist retornado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async getAll(@Param('id') idChallenge: string) {
        return this.checklistService.getChecklist(idChallenge)
    }

    @Patch(':id')
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'Atualizar status do checklist', description: 'Alterna o status de um item de checklist (completo/incompleto).', })
    @ApiParam({ name: 'id', description: 'ID do item de checklist', example: 'b0d2f93a-6789-4bcd-ae12-0987654321ff', })
    @ApiResponse({ status: 200, description: 'Status atualizado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Checklist não encontrado.' })
    updateStatus(@Param('id') id: string, @CurrentUser() user: { userId: string }) {
        return this.checklistService.updateStatus(id, user.userId);
    }

    @Delete(':id')
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'Excluir item de checklist', description: 'Remove um item de checklist existente. Somente o MANAGER pode excluir.', })
    @ApiParam({ name: 'id', description: 'ID do item de checklist a ser excluído', example: 'b0d2f93a-6789-4bcd-ae12-0987654321ff', })
    @ApiResponse({ status: 200, description: 'Item excluído com sucesso.' })
    @ApiResponse({ status: 404, description: 'Checklist não encontrado.' })
    async deleteC(@Param('id') id: string, @CurrentUser() user: { userId: string }) {
        return this.checklistService.delete(id, user.userId)
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar item do checklist', description: 'Edita o conteúdo (texto) de um item de checklist existente. Somente o MANAGER pode atualizar.', })
    @ApiParam({ name: 'id', description: 'ID do item de checklist', example: 'b0d2f93a-6789-4bcd-ae12-0987654321ff', })
    @ApiResponse({ status: 200, description: 'Checklist atualizado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Checklist não encontrado.' })
    @Roles(typeUser.MANAGER)
    async update(@Param('id') id: string, @Body() dto: UpdateChecklistDto, @CurrentUser() user: { userId: string }) {
        return this.checklistService.update(id, dto, user.userId)
    }

}
