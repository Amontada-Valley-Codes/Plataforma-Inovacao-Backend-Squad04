import { Body, Controller, Delete, Param, Patch, Post } from "@nestjs/common";
import { ConceptionDocumentService } from "./conception.service";
import { ApiBody, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { ConceptionDocumentDto, UpdateConceptionDto } from "../dto/ConceptionDocument.dto";

@Controller('detailed-screening')
export class ConceptionDocumentController {
    constructor(private readonly ConceptionDocument: ConceptionDocumentService) { }
    @Post('/:screeningId/conceptionDocument')
    @ApiOperation({
        summary: 'Criar documento de concepção',
        description: 'Cria um novo documento de concepção vinculado a uma triagem detalhada existente.'
    })
    @ApiParam({ name: 'screeningId', description: 'ID da Triagem Detalhada (UUID)', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiResponse({ status: 201, description: 'Documento criado com sucesso.' })
    @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
    @ApiResponse({ status: 404, description: 'Triagem detalhada não encontrada.' })
    @ApiResponse({ status: 409, description: 'Já existe uma concepção para esta triagem.' })
    async create(@Param('screeningId') screeningId: string, @Body() dto: ConceptionDocumentDto) {
        return this.ConceptionDocument.createImersion(screeningId, dto);
    }

    @Delete('/:id/conceptionDocument')
    @ApiOperation({
        summary: 'Deletar documento de concepção',
        description: 'Remove permanentemente um documento de concepção pelo seu ID único.'
    })
    @ApiParam({ name: 'id', description: 'ID do Documento de Concepção', example: '550e8400-e29b-41d4-a716-446655440000' })
    @ApiResponse({ status: 204, description: 'Documento removido com sucesso.' })
    @ApiResponse({ status: 404, description: 'Documento de concepção não encontrado.' })
    async delete(@Param('id') id: string) {
        return this.ConceptionDocument.deleteConception(id)
    }

    @Patch('/conception-document/:id')
    @ApiOperation({
        summary: 'Atualizar documento de concepção',
        description: 'Atualiza parcialmente os dados de um documento de concepção existente.'
    })
    @ApiParam({ name: 'id', description: 'ID do documento de concepção (UUID)' })
    @ApiResponse({ status: 200, description: 'Documento atualizado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Documento não encontrado.' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateConceptionDto
    ) {
        return this.ConceptionDocument.updateConception(id, dto);
    }
}