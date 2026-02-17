import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import { ConceptionDocumentService } from "./conception.service";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { ConceptionDocumentDto, UpdateConceptionDto } from "../dto/ConceptionDocument.dto";
import { JwtAuthGuard } from "src/Common/auth/guards/jwt.guard";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { Roles } from "src/Common/decorators/roles.decorator";

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('detailed-screening')
export class ConceptionDocumentController {
    constructor(private readonly ConceptionDocument: ConceptionDocumentService) { }


    @Post('conception-document/:screeningId')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({
        summary: 'Criar documento de concepção',
        description: 'Cria um novo documento de concepção vinculado a uma triagem detalhada existente.'
    })
    @ApiParam({ name: 'screeningId', description: 'ID da Triagem Detalhada (UUID)', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiResponse({
        status: 201, description: 'Documento criado com sucesso.',
        schema: {
            example: {
                "id": "1603cb3a-4771-434b-9c75-c15fc30dafa9",
                "ProductOverview": {
                    "summary": "Resumo do produto",
                    "targetAudience": "Público-alvo",
                    "valueProposition": "Proposta de valor"
                },
                "SolutionAlternatives": "Desenvolvimento interno, contratação de SaaS ou parceria com startup",
                "MakeorBuy": {
                    "type": "MAKE",
                    "justification": "Optou-se pelo desenvolvimento interno devido à necessidade de customização"
                },
                "InitialRisks": "Dependência de integração com sistemas legados e adoção pelos usuários",
                "TechnicalCapability": "Equipe interna com experiência em Node.js, NestJS e Prisma",
                "FinancialCapacity": "Orçamento aprovado para 12 meses de desenvolvimento e manutenção",
                "screeningId": "a662259a-f786-4278-aa60-d95c623edf9e"

            },
        },
    })
    @ApiResponse({ status: 400, description: 'Dados de entrada inválidos.' })
    @ApiResponse({ status: 404, description: 'Triagem detalhada não encontrada.' })
    @ApiResponse({ status: 409, description: 'Já existe um documento de concepção para esta triagem detalhada.' })
    async create(@Param('screeningId') screeningId: string, @Body() dto: ConceptionDocumentDto) {
        return this.ConceptionDocument.createImersion(screeningId, dto);
    }

    @Delete('conception-document/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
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

    @Put('/conception-document/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({
        summary: 'Atualizar documento de concepção',
        description: 'Atualiza os dados de um documento de concepção existente.'
    })
    @ApiParam({ name: 'id', description: 'ID do documento de concepção (UUID)' })
    @ApiResponse({
        status: 200, description: 'Documento atualizado com sucesso.', schema: {
            example: {
                "id": "1603cb3a-4771-434b-9c75-c15fc30dafa9",
                "ProductOverview": {
                    "summary": "Resumo do produto",
                    "targetAudience": "Público-alvo",
                    "valueProposition": "Proposta de valor"
                },
                "SolutionAlternatives": "Desenvolvimento interno, contratação de SaaS ou parceria com startup",
                "MakeorBuy": {
                    "type": "MAKE",
                    "justification": "Optou-se pelo desenvolvimento interno devido à necessidade de customização"
                },
                "InitialRisks": "Dependência de integração com sistemas legados e adoção pelos usuários",
                "TechnicalCapability": "Equipe interna com experiência em Node.js, NestJS e Prisma",
                "FinancialCapacity": "TESTE DE ATUALIZAÇÃO",
                "screeningId": "a662259a-f786-4278-aa60-d95c623edf9e"
            },
        },
    })
    @ApiResponse({ status: 404, description: 'Documento não encontrado.' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateConceptionDto
    ) {
        return this.ConceptionDocument.updateConception(id, dto);
    }

    @ApiOperation({ summary: 'Buscar documento de concepção por ID', description: 'Retorna um documento de concepção específico a partir do seu ID.' })
    @ApiParam({ name: 'id', description: 'ID do documento de concepção', example: '9f7c4a22-0f33-4c99-9a44-8cbb5e1f1b0a' })
    @ApiResponse({ status: 200, description: 'Documento de concepção encontrado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Documento de concepção não encontrado.' })
    @Get('/conception-document/findById/:id')
    async getTreen(@Param('id') id: string) {
        return this.ConceptionDocument.getConception(id)
    }
}