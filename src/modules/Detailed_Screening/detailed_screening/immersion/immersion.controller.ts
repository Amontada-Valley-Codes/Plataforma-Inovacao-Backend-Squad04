import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, UploadedFiles, UseGuards, UseInterceptors } from "@nestjs/common";
import { immersionDocumentService } from "./Immersion.service";
import { FilesInterceptor } from "@nestjs/platform-express";
import { extname } from "path";
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiConsumes, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { CompanySector } from "@prisma/client";
import { CreateImmersionDocumentDto, ImmersionDocumentUpdate, MapEmpathyDTO, MapEmpathyUpdateDto, ProblemTreeNodeDTO, ProblemTreeNodeDTOUpdate } from "../dto/CreateImmersionDocument.dto";
import { evidenceObject } from "../types/evidence-object";
import { CloudinaryServiceEvidence } from "../types/evidence.service";
import { JwtAuthGuard } from "src/Common/auth/guards/jwt.guard";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { Roles } from "src/Common/decorators/roles.decorator";

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('detailed-screening')
export class immersionDocumentController {
    constructor(private readonly immersionDocument: immersionDocumentService, private readonly CloudinaryService: CloudinaryServiceEvidence) { }

    //* Cria os dados iniciais do documento de imersão
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @UseInterceptors(
        FilesInterceptor('evidence', 5, {
            limits: {
                files: 5,
                fileSize: 10 * 1024 * 1024, // 10MB
            },
            fileFilter: (req, file, cb) => {
                const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf', '.docx'];
                const ext = extname(file.originalname).toLowerCase();

                if (allowedExtensions.includes(ext)) {
                    cb(null, true);
                } else {
                    cb(
                        new BadRequestException(
                            'Apenas JPG, JPEG, PNG, PDF e DOCX são permitidos!',
                        ),
                        false,
                    );
                }
            },
        }),
    )
    @ApiParam({ name: 'screeningId', description: 'ID da Triagem Detalhada (UUID)', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiOperation({ summary: 'Criar Documento de Imersão com evidências' })
    @ApiResponse({
        status: 201, description: 'Documento de Imersão criado com sucesso.',
        schema: {
            example: {
                "id": "48060f68-15e9-4be7-9851-027d4ea2412f",
                "POV": "Gestores públicos enfrentam dificuldades na tomada de decisão...",
                "HMW": "Como podemos melhorar o acesso a dados confiáveis?",
                "stakeholder": [
                    "FINANCIAL",
                    "COMMERCIAL"
                ],
                "evidence": [
                    {
                        "url": "https://res.cloudinary.com/dzqcgewdl/image/upload/v1769048348/Plataforma-De-Inovacao-Aberta-Corporativa/Requisitos_Amontada.pdf",
                        "type": "document",
                        "public_id": "Plataforma-De-Inovacao-Aberta-Corporativa/Requisitos_Amontada"
                    }
                ],
                "screeningId": "a662259a-f786-4278-aa60-d95c623edf9e"
            }
        },
    })
    @ApiResponse({ status: 404, description: 'Triagem detalhada não encontrada.' })
    @ApiBadRequestResponse({ description: 'Dados inválidos ou arquivos fora do padrão.' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Formulário de criação do Documento de Imersão',
        schema: {
            type: 'object',
            required: ['POV', 'HMW', 'stakeholder'],
            properties: {
                POV: {
                    type: 'string',
                    example: 'Gestores públicos enfrentam dificuldades na tomada de decisão...',
                },
                HMW: {
                    type: 'string',
                    example: 'Como podemos melhorar o acesso a dados confiáveis?',
                },
                stakeholder: {
                    type: 'array',
                    items: {
                        type: 'string',
                        enum: Object.values(CompanySector),
                    },
                    example: ['FINANCIAL', 'COMMERCIAL'],
                },
                evidence: {
                    type: 'array',
                    items: {
                        type: 'string',
                        format: 'binary',
                    },
                    description: 'Até 5 arquivos (imagens ou documentos)',
                },
            },
        },
    })
    @Post('immersion-document/:screeningId')
    async createImersao(
        @Param('screeningId') screeningId: string,
        @Body() data: CreateImmersionDocumentDto,
        @UploadedFiles() files?: Express.Multer.File[]) {
        let evidences: evidenceObject[] = [];

        if (files?.length) {
            evidences = await Promise.all(
                files.map((file) =>
                    this.CloudinaryService.uploadFile(
                        file.buffer,
                        file.originalname,
                    ),
                ),
            );
        }
        return this.immersionDocument.createImmersion(
            screeningId,
            data,
            evidences,
        );
    }

    //*atualiza documento de imersão
    @Put('immersion-document/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiConsumes('multipart/form-data')
    @ApiResponse({
        status: 200, description: 'Documento de Imersão atualizado com sucesso!',
        schema: {
            example: {
                "id": "48060f68-15e9-4be7-9851-027d4ea2412f",
                "POV": "teste de update",
                "HMW": "Como podemos melhorar o acesso a dados confiáveis?",
                "stakeholder": [
                    "FINANCIAL",
                    "COMMERCIAL"
                ],
                "evidence": [
                    {
                        "url": "https://res.cloudinary.com/dzqcgewdl/image/upload/v1769048348/Plataforma-De-Inovacao-Aberta-Corporativa/Requisitos_Amontada.pdf",
                        "type": "document",
                        "public_id": "Plataforma-De-Inovacao-Aberta-Corporativa/Requisitos_Amontada"
                    }
                ],
                "screeningId": "a662259a-f786-4278-aa60-d95c623edf9e"
            }
        }
    })
    @ApiResponse({ status: 404, description: 'Documento de imersão não encontrado' })
    @ApiOperation({ summary: 'Atualizar Documento de Imersão e suas evidências' })
    @ApiParam({ name: 'id', description: 'ID do documento de imersão', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiBody({
        description: 'Formulário de atualização do Documento de Imersão',
        schema: {
            type: 'object',
            properties: {
                POV: {
                    type: 'string',
                    example: 'Usuários não conseguem concluir o processo',
                },
                HMW: {
                    type: 'string',
                    example: 'Como podemos simplificar o fluxo?',
                },
                stakeholder: {
                    type: 'array',
                    items: {
                        type: 'string',
                        enum: Object.values(CompanySector),
                    },
                    example: ['FINANCIAL', 'COMMERCIAL'],
                },
                evidence: {
                    type: 'array',
                    items: {
                        type: 'string',
                        format: 'binary',
                    },
                    description: 'Novos arquivos de evidência',
                },
            },
        },
    })
    @UseInterceptors(
        FilesInterceptor('evidence', 5, {
            limits: {
                files: 5,
                fileSize: 10 * 1024 * 1024, // 10MB
            },
        }),
    )
    async updateImmersion(
        @Param('id') id: string,
        @UploadedFiles() files: Express.Multer.File[],
        @Body() dto: ImmersionDocumentUpdate,
    ) {
        const newFiles = files?.map(file => file.buffer);
        const fileNames = files?.map(file => file.originalname);

        return this.immersionDocument.updateImmersion(
            id,
            dto,
            newFiles,
            fileNames,
        );
    }

    //*deleta um documento de imersão
    @Delete('immersion-document/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({ summary: 'Remover Documento de Imersão' })
    @ApiParam({ name: 'id', description: 'ID do documento de imersão', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiOkResponse({ description: 'Documento de imersão removido com sucesso.' })
    @ApiNotFoundResponse({ description: 'Documento de imersão não encontrado.' })
    async deleteImmersion(@Param('id') id: string) {
        return this.immersionDocument.deleteImmersion(id);
    }

    //*retorna documento de imersão pelo ID já inclui o mapa da empatia e arvore dos problemas
    @ApiOperation({ summary: 'Retorna todos os dados do Documento de Imersão' })
    @ApiNotFoundResponse({ description: 'Documento de imersão não encontrado.' })
    @ApiResponse({
        status: 200, description: 'Documento de imersão retornado com sucesso!', schema: {
            example: {
                "id": "14cd0ed8-257-42cd-9120-b08246d9ebc1",
                "POV": "TESTE",
                "HMW": "Como podemos melhorar o acesso a dados confiáveis?",
                "stakeholder": [
                    "FINANCIAL",
                    "ACCOUNTING"
                ],
                "evidence": [
                    {
                        "url": "https://res.cloudinary.com/dzqcgewdl/image/upload/v1769049478/Plataforma-De-Inovacao-Aberta-Corporativa/Requisitos_Amontada.pdf",
                        "type": "document",
                        "public_id": "Plataforma-De-Inovacao-Aberta-Corporativa/Requisitos_Amontada"
                    }
                ],
                "screeningId": "a662259a-f786-4278-aa60-d95c623edf9e",
                "mapEmpathies": [],
                "problemTree": []
            },
        },
    })
    @ApiParam({ name: 'id', description: 'ID do documento de imersão', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @Get('immersion-document/:id')
    async getImmersin(@Param('id') id: string) {
        return this.immersionDocument.getImmersion(id)
    }


    //------------------------Crud de arvore dos problemas---------------------
    //*cria arvore de problemas vinculada a um documento de imersão
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({
        summary: 'Criar árvore de problemas',
        description: 'Cria a árvore de problemas vinculada a um documento de imersão.'
    })
    @ApiBody({ type: ProblemTreeNodeDTO })
    @ApiParam({ name: 'immersionId', description: 'ID do documento de imersão', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiResponse({ status: 404, description: 'Documento de imersão não encontrado.' })
    @ApiResponse({
        status: 201, description: 'Árvore criada com sucesso', schema: {
            example: {
                schema: {
                    example: {
                        "id": "13e43b51-ea36-4a19-b4ee-3c02e66b86d2",
                        "description": "Baixa eficiência no atendimento ao cidadão",
                        "type": "PROBLEM",
                        "immersionId": "14cd0ed8-2d57-42cd-9120-b08246d9ebc1",
                        "parentId": null,
                        "children": [
                            {
                                "id": "c8b4cd35-2141-4baa-94cb-ac6bf565a15d",
                                "description": "Sistemas de TI obsoletos",
                                "type": "CAUSE",
                                "immersionId": "14cd0ed8-2d57-42cd-9120-b08246d9ebc1",
                                "parentId": "13e43b51-ea36-4a19-b4ee-3c02e66b86d2",
                                "children": [
                                    {
                                        "id": "2bb64826-f055-44e4-b079-87bbfd7589af",
                                        "description": "Falta de verba para atualização de hardware",
                                        "type": "CAUSE",
                                        "immersionId": "14cd0ed8-2d57-42cd-9120-b08246d9ebc1",
                                        "parentId": "c8b4cd35-2141-4baa-94cb-ac6bf565a15d",
                                        "children": []
                                    }
                                ]
                            },
                            {
                                "id": "b198fe76-cda1-407b-82a8-3cd510893881",
                                "description": "Aumento no tempo de espera nas filas",
                                "type": "EFFECT",
                                "immersionId": "14cd0ed8-2d57-42cd-9120-b08246d9ebc1",
                                "parentId": "13e43b51-ea36-4a19-b4ee-3c02e66b86d2",
                                "children": []
                            }
                        ]
                    },
                },
            },
        },
    })
    @Post('immersion-document/problemTreen/:immersionId')
    @ApiBody({ type: ProblemTreeNodeDTO })
    async createPrblema(@Body() data: ProblemTreeNodeDTO, @Param('immersionId') immersionId: string) {
        return this.immersionDocument.createTree(immersionId, data)
    }

    //*deleta arvore ou no
    @Delete('immersion-document/problemTreen/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({
        summary: 'Excluir nó da árvore de problemas', description: `- Se o ID for do tipo **PROBLEM**, toda a árvore será removida  
- Se o ID for do tipo **CAUSE** ou **EFFECT**, apenas o nó será removido`})
    @ApiParam({ name: 'id', description: 'ID do nó da árvore de problemas', example: '13e43b51-ea36-4a19-b4ee-3c02e66b86d2' })
    @ApiResponse({ status: 200, description: 'Nó ou árvore removida com sucesso' })
    async deleteTree(@Param('id') id: string) {
        return this.immersionDocument.deleteNode(id);
    }

    //*atualiza no da arvore
    @Put('immersion-document/problemTreen/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({ summary: 'Atualizar nó da árvore de problemas' })
    @ApiParam({ name: 'id', description: 'ID do nó da árvore', example: 'c8b4cd35-2141-4baa-94cb-ac6bf565a15d' })
    @ApiBody({
        description: 'Dados para atualização do nó',
        schema: {
            type: 'object',
            properties: {
                description: {
                    type: 'string',
                    example: 'teste de update cause1',
                },
                type: {
                    type: 'string',
                    enum: ['CAUSE', 'EFFECT', 'PROBLEM'],
                    example: 'CAUSE',
                },
            },
            required: ['description', 'type'],
        },
    })
    @ApiResponse({ status: 200, description: 'Nó atualizado com sucesso' })
    async updateProblemNode(@Param('id') id: string, @Body() data: ProblemTreeNodeDTOUpdate) {
        return this.immersionDocument.updateNode(id, data);
    }


    //*retorna dados do arvore através do ID da imersão
    @Get('immersion-document/problemTreen/:immersionId')
    @ApiOperation({
        summary: 'Buscar árvore de problemas da imersão',
        description: 'Retorna a árvore de problemas completa vinculada a um documento de imersão.'
    })
    @ApiParam({ name: 'immersionId', description: 'ID do documento de imersão', example: '14cd0ed8-2d57-42cd-9120-b08246d9ebc1' })
    @ApiResponse({ status: 404, description: 'Documento de imersão não encontrado.' })
    async getTreen(@Param('immersionId') immersionId: string) {
        return this.immersionDocument.getTree(immersionId)
    }

    //------------------------Crud de mapa da empatia ---------------------
    @Post('immersion-document/mapEmpathy/:immersionId')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({ summary: 'Criar mapa de empatia', description: 'Cria um mapa de empatia vinculado a um documento de imersão.' })
    @ApiParam({ name: 'immersionId', description: 'ID do documento de imersão', example: '14cd0ed8-2d57-42cd-9120-b08246d9ebc1' })
    @ApiResponse({
        status: 201, description: 'Mapa de empatia criado com sucesso', schema: {
            example: {
                "id": "3daa2f74-c129-48b4-b600-4df38e374e5d",
                "listen": "Colegas reclamam da falta de apoio psicológico na empresa",
                "see": "Ambiente de trabalho com alta pressão e metas agressivas",
                "speakAndDo": "Diz que está tudo bem, mas apresenta sinais de estresse",
                "pains": "Burnout, ansiedade, falta de apoio emocional",
                "gains": "Bem-estar, equilíbrio emocional, reconhecimento profissional",
                "immersionId": "14cd0ed8-2d57-42cd-9120-b08246d9ebc1"
            }
        },
    })
    @ApiResponse({ status: 404, description: 'Documento de imersão não encontrado' })
    @ApiBody({ type: MapEmpathyDTO })
    async createMap(@Body() data: MapEmpathyDTO, @Param('immersionId') immersionId: string) {
        return this.immersionDocument.createMapEmpathy(immersionId, data)
    }

    @Put('immersion-document/mapEmpathy/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({ summary: 'Atualizar mapa de empatia', description: 'Atualiza os dados de um mapa de empatia existente.' })
    @ApiParam({ name: 'id', description: 'ID do mapa de empatia', example: 'a12e3b51-ea36-4a19-b4ee-3c02e66b86d2' })
    @ApiResponse({ status: 200, description: 'Mapa de empatia atualizado com sucesso' })
    @ApiResponse({ status: 404, description: 'Mapa de empatia não encontrado' })
    @ApiBody({ type: MapEmpathyUpdateDto })
    async updateMap(@Body() data: MapEmpathyUpdateDto, @Param('id') id: string) {
        return this.immersionDocument.updateMapEmpathy(id, data)
    }

    @Delete('immersion-document/mapEmpathy/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
    @ApiOperation({ summary: 'Excluir mapa de empatia', description: 'Remove o mapa de empatia vinculado ao documento de imersão.' })
    @ApiParam({ name: 'id', description: 'ID do mapa de empatia', example: 'a12e3b51-ea36-4a19-b4ee-3c02e66b86d2' })
    @ApiResponse({ status: 200, description: 'Mapa de empatia removido com sucesso' })
    @ApiResponse({ status: 404, description: 'Mapa de empatia não encontrado' })
    async deleteMapdaempatia(@Param('id') id: string) {
        return this.immersionDocument.deleteMapEmpathy(id);
    }

    @Get('immersion-document/mapEmpathy/:id')
    @ApiOperation({ summary: 'Buscar mapa de empatia', description: 'Retorna os dados do mapa de empatia pelo seu ID.' })
    @ApiParam({ name: 'id', description: 'ID do mapa de empatia', example: 'a12e3b51-ea36-4a19-b4ee-3c02e66b86d2' })
    @ApiResponse({ status: 200, description: 'Mapa de empatia retornado com sucesso' })
    @ApiResponse({ status: 404, description: 'Mapa de empatia não encontrado' })
    async get(@Param('id') id: string) {
        return this.immersionDocument.getMapEmpathy(id)
    }
}