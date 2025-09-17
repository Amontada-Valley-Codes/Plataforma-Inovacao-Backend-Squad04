import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { ApiBody, ApiOperation, ApiParam, ApiProperty, ApiResponse } from '@nestjs/swagger';
import { Enterprise } from '@prisma/client';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';

@Controller('enterprise')
export class EnterpriseController {
    constructor(private readonly enterpriseService: EnterpriseService) { }
    @Post()
    @ApiProperty({ description: 'cria nova empresa' })
    @ApiBody({ type: CreateEnterpriseDto })
    async createEnterprise(@Body() data: CreateEnterpriseDto) {
        return this.enterpriseService.createEnterprise(data)
    }
    @Get()
    async findMany() {
        return this.enterpriseService.findMany()
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.enterpriseService.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar uma empresa' })
    @ApiResponse({ status: 200, description: 'empresa atualizada com sucesso.' })
    @ApiParam({ name: 'id', type: String, description: 'ID da empresa' })
    @ApiBody({ type: UpdateEnterpriseDto })
    update(@Param('id') id: string, @Body() data: UpdateEnterpriseDto) {
        return this.enterpriseService.update(id, data);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.enterpriseService.remove(id);
    }
}


