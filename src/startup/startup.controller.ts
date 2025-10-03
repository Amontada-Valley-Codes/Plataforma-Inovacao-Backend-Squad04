import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Query } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import { UpdateStartupDto } from './dto/update_startup';
import { CreateStartupDto } from './dto/create_startup';

@Controller('startup')
export class startupController {
    constructor(private readonly service: ServiceStartup) { }

    // =====================
    // CRUD
    // =====================

    @Post()
    @ApiOperation({
        summary: 'Criar nova startup',
        description: 'Cria uma nova startup no sistema a partir dos dados fornecidos.',
    })
    @ApiBody({
        description: 'Objeto com os dados necessários para cadastrar uma startup.',
        required: true,
        type: CreateStartupDto,
        examples: {
            exemplo1: {
                summary: 'Startup de saúde',
                value: {
                    name: 'HealthTrack',
                    description: 'Plataforma de monitoramento de saúde por IA',
                    segment: 'HEALTH',
                    technologies: ['AI', 'IOT'],
                    problemsSolved: ['HEALTHCARE'],
                },
            },
            exemplo2: {
                summary: 'Startup de educação',
                value: {
                    name: 'EduTech',
                    description: 'Plataforma de cursos com realidade aumentada',
                    segment: 'EDUCATION',
                    technologies: ['VR', 'CLOUD'],
                    problemsSolved: ['EDUCATION'],
                },
            },
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Startup criada com sucesso.',
        schema: {
            example: {
                id: '1',
                name: 'HealthTrack',
                description: 'Plataforma de monitoramento de saúde por IA',
                segment: 'HEALTH',
                technologies: ['AI', 'IOT'],
                problemsSolved: ['HEALTHCARE'],
                createdAt: '2025-09-30T14:35:00.000Z',
                updatedAt: '2025-09-30T14:35:00.000Z',
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Dados inválidos. O payload enviado não segue o formato esperado.',
    })
    create(@Body() dto: CreateStartupDto) {
        return this.service.create(dto);
    }


    @Get()
    @ApiOperation({ summary: 'Listar todas as startups' })
    @ApiResponse({
        status: 200,
        description: 'Lista de startups retornada com sucesso.',
        schema: {
            example: [
                {
                    id: '1',
                    name: 'HealthTrack',
                    segment: 'HEALTH',
                    technologies: ['AI', 'IOT'],
                    problemsSolved: ['HEALTHCARE'],
                },
                {
                    id: '2',
                    name: 'EduTech',
                    segment: 'EDUCATION',
                    technologies: ['VR', 'CLOUD'],
                    problemsSolved: ['EDUCATION'],
                },
            ],
        },
    })
    async findAll() {
        return await this.service.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Buscar startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiResponse({
        status: 200,
        description: 'Startup encontrada.',
        schema: {
            example: {
                id: '1',
                name: 'HealthTrack',
                description: 'Plataforma de monitoramento de saúde por IA',
                segment: 'HEALTH',
                technologies: ['AI', 'IOT'],
                problemsSolved: ['HEALTHCARE'],
            },
        },
    })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    findOne(@Param('id') id: string) {
        return this.service.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiBody({
        description: 'Dados para atualização da startup',
        type: UpdateStartupDto,
        examples: {
            exemploAtualizacao: {
                summary: 'Atualizar descrição e tecnologias',
                value: {
                    description: 'Nova descrição atualizada da startup',
                    technologies: ['AI', 'BLOCKCHAIN'],
                },
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Startup atualizada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    update(@Param('id') id: string, @Body() dto: UpdateStartupDto) {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiResponse({ status: 200, description: 'Startup removida com sucesso.' })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    remove(@Param('id') id: string) {
        return this.service.remove(id);
    }

    // Filtrar por segmento
    @Get('filter/segment')
    @ApiOperation({ summary: 'Filtrar startups por segmento' })
       @ApiQuery({
        name: 'segment',
        enum: segment, // dropdown
        required: true,
        description:
            'Selecione um segmentos para filtrar as startups. Será retornado quem tiver este segmentoo.',
        example: 'TECHNOLOGY',
    })
    async getBySegment(@Query('segment')  segmentParam: segment) {
        return this.service.segmentFilter(segmentParam);
    }

    // Filtrar por tecnologias (query: tech=AI&tech=CLOUD)
    @Get('filter/technology')
    @ApiOperation({ summary: 'Filtrar startups por tecnologias usadas' })
    @ApiQuery({
        name: 'tech',
        required: true,
        description: 'Array de tecnologias',
        enum: TechnologyUsed, // 🔑 gera drop-down com valores do enum Prisma
        isArray: true,
        example: ['AI', 'IOT'], // ⚠ use IOT, não IoT
    })
    async getByTechnology(@Query('tech') tech: string | string[]) {
        const techArray = Array.isArray(tech) ? tech : [tech];

        // Validar e converter para enum
        const techEnum: TechnologyUsed[] = techArray
            .map(t => t.toUpperCase() as TechnologyUsed)
            .filter(t => Object.values(TechnologyUsed).includes(t));

        if (techEnum.length === 0)
            throw new NotFoundException('Nenhuma tecnologia válida fornecida');

        return this.service.technologyFilter(techEnum);
    }

    @Get('filter/problem')
    @ApiOperation({
        summary: 'Filtrar startups por problema resolvido',
        description:
            'Retorna todas as startups que resolvem o problema informado.',
    })
    @ApiQuery({
        name: 'problem',
        enum: ProblemSolved, // dropdown
        required: true,
        description:
            'Selecione um problema para filtrar as startups. Será retornado quem resolver este problema.',
        example: 'HEALTHCARE',
    })
    async getByProblem(@Query('problem') problem: ProblemSolved) {
        return this.service.problemFilter([problem]); // coloca em array para manter a lógica
    }

}