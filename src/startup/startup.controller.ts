import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ProblemSolved, segment, TechnologyUsed, typeUser } from '@prisma/client';
import { UpdateStartupDto } from './dto/update_startup';
import { CreateStartupDto } from './dto/create_startup';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('startup')
export class startupController {
    constructor(private readonly service: ServiceStartup) { }

    // =====================
    // CRUD
    // =====================

    @Post()
    @Roles(typeUser.ADMINISTRATOR)
    @ApiOperation({ summary: 'Criar nova startup', description: 'Cria uma nova startup no sistema a partir dos dados fornecidos.', })
    @ApiBody({ description: 'Objeto com os dados necessários para cadastrar uma startup.', type: CreateStartupDto })
    @ApiResponse({ status: 400, description: 'Dados inválidos. O payload enviado não segue o formato esperado.', })
    create(@Body() dto: CreateStartupDto) {
        return this.service.create(dto);
    }


    @Get()
    @Roles(typeUser.ADMINISTRATOR, typeUser.MANAGER, typeUser.EVALUATOR)
    @ApiOperation({ summary: 'Listar todas as startups' })
    @ApiResponse({ status: 200, description: 'Lista de startups retornada com sucesso.', })
    async findAll() {
        return await this.service.findAll();
    }

    @Get(':id')
    @Roles(typeUser.ADMINISTRATOR, typeUser.MANAGER, typeUser.EVALUATOR)
    @ApiOperation({ summary: 'Buscar startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiResponse({ status: 200, description: 'Startup encontrada.', })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    findOne(@Param('id') id: string) {
        return this.service.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiBody({ description: 'Dados para atualização da startup', type: UpdateStartupDto })
    @ApiResponse({ status: 200, description: 'Startup atualizada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    update(@Param('id') id: string, @Body() dto: UpdateStartupDto) {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    @Roles(typeUser.ADMINISTRATOR)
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
    async getBySegment(@Query('segment') segmentParam: segment) {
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