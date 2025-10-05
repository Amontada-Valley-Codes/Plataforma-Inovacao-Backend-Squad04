import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { ApiBody, ApiParam, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@Controller('enterprise')
export class EnterpriseController {
    constructor(private readonly enterpriseService: EnterpriseService) { }

    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @Post()
    @ApiOperation({ summary: 'Cria uma nova empresa' })
    @ApiBody({ type: CreateEnterpriseDto })
    async createEnterprise(@Body() data: CreateEnterpriseDto) {
        return this.enterpriseService.createEnterprise(data)
    }

    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @Get()
    @ApiOperation({ summary: 'Retornar todas as empresas cadastradas' })
    async findMany() {
        return this.enterpriseService.findMany()
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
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
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @ApiOperation({ summary: 'Deleta uma empresa' })
    remove(@Param('id') id: string) {
        return this.enterpriseService.remove(id);
    }

    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
     @ApiOperation({ summary: 'Retornar todas as empresas que estão solicitando aprovação' })
    @Get('/pending/approve')
    async getPending() {
        return this.enterpriseService.getPendingEnterprises();
    }

    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
     @ApiOperation({ summary: 'Aprovar cadastro de uma empresa' })
    @Post(':id/approve')
    async approve(
        @Param('id') id: string
    ) {
        return this.enterpriseService.approveEnterprise(id);
    }


    //*rota publica para se cadastrar
    @Post('public')
     @ApiOperation({ summary: 'Rota pública para empresa ser cadastrada' })
    async createPublic(@Body() dto: CreateEnterpriseDto) {
        return this.enterpriseService.createEnterprisePublic(dto);
    }

}


