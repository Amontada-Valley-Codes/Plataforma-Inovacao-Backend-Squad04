import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ProblemSolved, segment, TechnologyUsed } from '@prisma/client';

@Controller('startup')
export class startupController {
    constructor(private readonly service: ServiceStartup) { }
    @Get()
    async findAll() {
        return await this.service.findAll()
    }
    //     @Get('filter')
    // async findull(
    //   @Query('segment') segment?: string,
    //   @Query('problem') problem?: string,
    //   @Query('technology') technology?: string,
    // ) {
    //   return this.service.findoll({ segment, problem, technology });
    // }

    // startup.controller.ts
    // @Get('search')
    // async search(
    //     @Query('segment') segment?: string,
    //     @Query('problem') problem?: string,
    //     @Query('technology') technology?: string,
    // ) {
    //     return this.service.findoll({ segment, problem, technology, });
    // }

    // Filtrar por segmento
    @Get('filter/segment/:segment')
    @ApiOperation({ summary: 'Filtrar startups por segmento' })
    @ApiParam({ name: 'segment', enum: segment })
    async getBySegment(@Param('segment') segmentParam: segment) {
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