import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { ApiBody, ApiParam, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { typeUser } from '@prisma/client';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { use } from 'passport';
import { UpdateIceConfigDto } from './dto/update-ice-config.dto';

@Controller('enterprise')
export class EnterpriseController {
    constructor(private readonly enterpriseService: EnterpriseService) { }
    
    //*ADMIN cria uma nova empresa
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @Post()
    @ApiOperation({
        summary: '(ADMINISTRADOR) Criar nova empresa',
        description: 'Cria uma nova empresa no sistema. Apenas usuários com papel **ADMINISTRADOR** podem acessar esta rota.',
    })
    @ApiResponse({ status: 201, description: 'Empresa criada com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autorizado.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos.' })
    @ApiBody({ type: CreateEnterpriseDto })
    async createEnterprise(@Body() data: CreateEnterpriseDto) {
        return this.enterpriseService.createEnterprise(data)
    }
    
    //*Retorna todas as empresas cadastradas
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @Get()
    @ApiOperation({
        summary: 'Listar todas as empresas cadastradas',
        description: 'Retorna uma lista com todas as empresas cadastradas no sistema.',
    })
    @ApiResponse({ status: 200, description: 'Lista de empresas retornada com sucesso.' })
    async findMany() {
        return this.enterpriseService.findMany()
    }
    

    @Get('ICE-config')
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Buscar pesos e ponto de corte configurados para a empresa' })
    @ApiResponse({ status: 200, description: 'Configuração retornada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Configuração ainda não definida para esta empresa.' })
    async getConfig(@CurrentUser('enterpriseId') enterpriseId: string) {
        return this.enterpriseService.getIceConfig(enterpriseId);
    }

    //*Retorna uma empresa pelo ID
    @Get(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR, 'COLLABORATOR', 'MANAGER')
    @ApiOperation({
        summary: 'Buscar empresa pelo ID',
        description: 'Retorna as informações de uma empresa específica com base no seu ID.',
    })
    @ApiResponse({ status: 200, description: 'Empresa encontrada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Empresa não encontrada.' })
    @ApiParam({ name: 'id', description: 'ID da empresa a ser buscada', example: 'e1a4c3d0-1234-4abc-9f00-abc123def456' })
    findOne(@Param('id') id: string, @CurrentUser('enterpriseId') enterpriseId: string,
        @CurrentUser('userId') userId: string, @CurrentUser('type_user') typeUser: typeUser) {
        return this.enterpriseService.findOne(id, enterpriseId, userId, typeUser);
    }

    //*Só gestores podem atualizar as informações de sua empresa
    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER')
    @ApiOperation({
        summary: 'Atualizar uma empresa',
        description: 'Atualiza os dados de uma empresa existente pelo seu ID. Acesso restrito a **GESTORES**.',
    })
    @ApiResponse({ status: 200, description: 'Empresa atualizada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Empresa não encontrada.' })
    @ApiBody({ type: UpdateEnterpriseDto })
    update(@Body() data: UpdateEnterpriseDto, @CurrentUser() user: { email: string, enterpriseId: string }) {
        return this.enterpriseService.update(user.enterpriseId, data, user.email);
    }

    //*deletar empresa
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @ApiOperation({
        summary: 'Deletar empresa',
        description: 'Remove uma empresa do sistema com base no ID informado. Apenas **ADMINISTRADORES** podem executar esta operação.',
    })
    @ApiResponse({ status: 200, description: 'Empresa deletada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Empresa não encontrada.' })
    @ApiParam({ name: 'id', description: 'ID da empresa a ser deletada', example: 'e1a4c3d0-1234-4abc-9f00-abc123def456' })
    remove(@Param('id') id: string) {
        return this.enterpriseService.remove(id);
    }

    //*Listar empresas que estão aguardando aprovação do ADMIN
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @ApiOperation({
        summary: 'Listar empresas pendentes de aprovação',
        description: 'Retorna todas as empresas que estão aguardando aprovação do administrador.',
    })
    @ApiResponse({ status: 200, description: 'Lista de empresas pendentes retornada com sucesso.' })
    @Get('/pending/approve')
    async getPending() {
        return this.enterpriseService.getPendingEnterprises();
    }

    //*ADMIN aprovar cadastro de empresa
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @ApiOperation({
        summary: 'Aprovar cadastro de empresa',
        description: 'Aprova a criação de uma empresa que está com o status pendente. Apenas **ADMINISTRADORES** têm acesso.',
    })
    @ApiResponse({ status: 200, description: 'Empresa aprovada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Empresa não encontrada ou já aprovada.' })
    @ApiParam({ name: 'id', description: 'ID da empresa a ser aprovada', example: 'e1a4c3d0-1234-4abc-9f00-abc123def456' })
    @Post(':id/approve')
    async approve(
        @Param('id') id: string
    ) {
        return this.enterpriseService.approveEnterprise(id);
    }

    //*pesquisar por nome
    @Get('search/name')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.ADMINISTRATOR)
    @ApiOperation({ summary: 'Pesquisar empresa por nome.', description: 'Apenas **ADMINISTRADORES** têm acesso.' })
    async searchByName(@Query('name') name: string) {
        return this.enterpriseService.findByName(name);
    }


    //*rota publica para se cadastrar
    @Post('public')
    @ApiOperation({
        summary: 'Cadastro público de empresa',
        description: 'Rota pública que permite que empresas realizem o cadastro inicial no sistema sem precisar de autenticação.',
    })
    @ApiResponse({ status: 201, description: 'Empresa cadastrada com sucesso. Aguardando aprovação do administrador.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos.' })
    async createPublic(@Body() dto: CreateEnterpriseDto) {
        return this.enterpriseService.createEnterprisePublic(dto);
    }


    //*Atualizar apenas a foto de capa
    @Patch('coverImage')
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Atualizar capa da empresa' })
    @ApiBody({
        description: 'Formulário de atualização de empresa',
        schema: {
            type: 'object',
            properties: {
                coverImage: {
                    type: 'string',
                    format: 'binary',
                    description: 'Imagem de capa da empresa (máximo 1 arquivo)',
                },
            },
        },
    })
    @UseInterceptors(
        FileInterceptor('coverImage', {
            limits: {
                fileSize: 2 * 1024 * 1024, // 2MB
            },
            fileFilter: (req, file, cb) => {
                const allowedExtensions = ['.jpg', '.jpeg', '.png'];
                const ext = extname(file.originalname).toLowerCase();
                if (allowedExtensions.includes(ext)) {
                    cb(null, true);
                } else {
                    cb(
                        new BadRequestException(
                            'Apenas arquivos JPG, JPEG e PNG são permitidos!',
                        ),
                        false,
                    );
                }
            },
        }),
    )
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER')
    async updatecoverImage(
        @UploadedFile() file: Express.Multer.File,
        @CurrentUser() users: { enterpriseId: string }
    ) {
        const newImage = file?.buffer;
        return this.enterpriseService.coverImage(users.enterpriseId, newImage);
    }
    
    
    //*atualizar foto de perfil
    @Patch('profileImage')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER')
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Atualizar foto de perfil da empresa' })
    @ApiBody({
        description: 'Formulário de atualização da empresa',
        schema: {
            type: 'object',
            properties: {
                profileImage: {
                    type: 'string',
                    format: 'binary',
                    description: 'Imagem de perfil da empresa (máximo 1 arquivo)',
                },
            },
        },
    })
    @UseInterceptors(
        FileInterceptor('profileImage', {
            limits: {
                fileSize: 2 * 1024 * 1024, // 2MB
            },
            fileFilter: (req, file, cb) => {
                const allowedExtensions = ['.jpg', '.jpeg', '.png'];
                const ext = extname(file.originalname).toLowerCase();
                if (allowedExtensions.includes(ext)) {
                    cb(null, true);
                } else {
                    cb(
                        new BadRequestException(
                            'Apenas arquivos JPG, JPEG e PNG são permitidos!',
                        ),
                        false,
                    );
                }
            },
        }),
    )
    async profileImage(@UploadedFile() file: Express.Multer.File, @CurrentUser() users: { enterpriseId: string }) {
        const newImage = file?.buffer;
        return this.enterpriseService.profileImage(users.enterpriseId, newImage);
    }
    
    @Put('ICE-config')
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Configurar pesos e ponto de corte do ICE para a empresa' })
    async updateConfig(@CurrentUser('enterpriseId') enterpriseId: string, @Body() dto: UpdateIceConfigDto) {
        return this.enterpriseService.updateIceConfig(enterpriseId, dto);
    }
    @Get('user/enterpriseMe')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Retorna os dados da empresa vinculada ao usuário logado.', description:
            'Esta rota busca as informações completas da empresa associada ao usuário autenticado através do token JWT.',
    })
    async findEnterprise(@CurrentUser() users: { enterpriseId: string, userId: string }) {
        return this.enterpriseService.findEnterprise(users.enterpriseId, users.userId)
    }
}


