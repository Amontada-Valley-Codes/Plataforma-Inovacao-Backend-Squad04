import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { ApiBody, ApiParam, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';

@Controller('enterprise')
export class EnterpriseController {
    constructor(private readonly enterpriseService: EnterpriseService) { }
    
    @Post()
    @ApiOperation({ summary: 'Cria uma nova empresa' })
    @ApiBody({ type: CreateEnterpriseDto })
    async createEnterprise(@Body() data: CreateEnterpriseDto) {
        return this.enterpriseService.createEnterprise(data)
    }
    @Get()
    @ApiOperation({ summary: 'Retornar todas as empresas cadastradas' })
    async findMany() {
        return this.enterpriseService.findMany()
    }

    @Get(':id')
    @ApiOperation({ summary: 'Retorna uma empresa pelo ID' })
    findOne(@Param('id') id: string) {
        return this.enterpriseService.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar uma empresa' })
    @ApiResponse({ status: 200, description: 'Empresa atualizada com sucesso.' })
    @ApiParam({ name: 'id', type: String, description: 'ID da empresa' })
    @ApiBody({ type: UpdateEnterpriseDto })
    update(@Param('id') id: string, @Body() data: UpdateEnterpriseDto) {
        return this.enterpriseService.update(id, data);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Deletar uma empresa' })
    remove(@Param('id') id: string) {
        return this.enterpriseService.remove(id);
    }
}


