import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ProblemSolved, segment, TechnologyUsed, typeUser } from '@prisma/client';
import { UpdateStartupDto } from './dto/update_startup';
import { CreateStartupDto } from './dto/create_startup';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';

@Controller('startup')
export class startupController {
    constructor(private readonly service: ServiceStartup) { }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR')
    @ApiOperation({
        summary: 'Criar nova startup(ADMINISTRADOR)',
        description: 'Cria uma nova startup no sistema a partir dos dados fornecidos.'
    })
    @ApiBody({ type: CreateStartupDto })
    @ApiResponse({ status: 201, description: 'Startup criada com sucesso.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos. O payload enviado não segue o formato esperado.', })
    create(@Body() dto: CreateStartupDto) {
        return this.service.create(dto);
    }


    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR', 'MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Listar todas as startups(APROVADAS)' })
    @ApiResponse({
        status: 200,
        description: 'Lista de startups retornada com sucesso.',
    })
    async findAll() {
        return await this.service.findAll();
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR', 'EVALUATOR', 'MANAGER', 'STARTUP', 'COMMON')
    @ApiOperation({ summary: 'Buscar startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiResponse({ status: 200, description: 'Startup encontrada.', })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    findOne(@Param('id') id: string) {
        return this.service.findOne(id);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('STARTUP')
    @ApiOperation({ summary: 'Atualizar startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiBody({ description: 'Dados para atualização da startup', type: UpdateStartupDto })
    @ApiResponse({ status: 200, description: 'Startup atualizada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    update(@Param('id') id: string, @Body() dto: UpdateStartupDto, @CurrentUser() users: { email: string }) {
        return this.service.update(id, dto, users.email);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR')
    @ApiOperation({ summary: 'Remover startup por ID' })
    @ApiParam({ name: 'id', description: 'ID da startup' })
    @ApiResponse({ status: 200, description: 'Startup removida com sucesso.' })
    @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
    remove(@Param('id') id: string) {
        return this.service.remove(id);
    }

    //*Listar empresas que estão aguardando aprovação do ADMIN
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR')
    @ApiOperation({
        summary: 'Listar startups pendentes de aprovação',
        description: 'Retorna todas as startups que estão aguardando aprovação do administrador.',
    })
    @ApiResponse({ status: 200, description: 'Lista de startups pendentes retornada com sucesso.' })
    @Get('/pending/approve')
    async getPending() {
        return this.service.getPendingStartup();
    }

    //*ADMIN aprovar cadastro de empresa
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR')
    @ApiOperation({
        summary: 'Aprovar cadastro de startup',
        description: 'Aprova a criação de uma startups que está com o status pendente. Apenas **ADMINISTRADORES** têm acesso.',
    })
    @ApiResponse({ status: 200, description: 'startup aprovada com sucesso.' })
    @ApiResponse({ status: 404, description: 'startup não encontrada ou já aprovada.' })
    @ApiParam({ name: 'id', description: 'ID da startup a ser aprovada', example: 'e1a4c3d0-1234-4abc-9f00-abc123def456' })
    @Post(':id/approve')
    async approve(
        @Param('id') id: string
    ) {
        return this.service.approveStartup(id);
    }


    //*rota publica para se cadastrar
    @Post('public')
    @ApiOperation({
        summary: 'Rota pública para cadastro de startup',
        description: 'Rota pública que permite que startups realizem o cadastro inicial no sistema sem precisar de autenticação.',
    })
    @ApiResponse({ status: 201, description: 'startup cadastrada com sucesso. Aguardando aprovação do administrador.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos.' })
    async createPublic(@Body() dto: CreateStartupDto) {
        return this.service.createStartupPublic(dto);
    }

    //*Atualizar apenas a foto de capa
    @Patch('coverImage')
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Atualizar capa da startup' })
    @ApiBody({
        description: 'Formulário de atualização de startup',
        schema: {
            type: 'object',
            properties: {
                coverImage: {
                    type: 'string',
                    format: 'binary',
                    description: 'Imagem da capa de startup (máximo 1 arquivo)',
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
    @Roles(typeUser.STARTUP)
    async updatecoverImage(
        @UploadedFile() file: Express.Multer.File,
        @CurrentUser() users: { startupId: string }
    ) {
        const newImage = file?.buffer;
        return this.service.coverImage(users.startupId, newImage);
    }


    //*atualizar foto de perfil
    @Patch('profileImage')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.STARTUP)
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Atualizar foto de perfil da startup' })
    @ApiBody({
        description: 'Formulário de atualização de startup',
        schema: {
            type: 'object',
            properties: {
                profileImage: {
                    type: 'string',
                    format: 'binary',
                    description: 'Imagem do perfil da startup (máximo 1 arquivo)',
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
    async profileImage(@UploadedFile() file: Express.Multer.File, @CurrentUser() users: { startupId: string }) {
        const newImage = file?.buffer;
        return this.service.profileImage(users.startupId, newImage);
    }


    @Get('search/name/startup')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR', 'MANAGER')
    @ApiOperation({ summary: 'Pesquisar startup por nome.', description: 'Apenas **ADMINISTRADORES,GESTORES E AVALIADORES** têm acesso.' })
    async searchByName(@Query('name') name: string) {
        return this.service.findByName(name);
    }

    // Filtrar por segmento
    @Get('filter/segment')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR', 'EVALUATOR', 'MANAGER')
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
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR', 'EVALUATOR', 'MANAGER')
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
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('ADMINISTRATOR', 'EVALUATOR', 'MANAGER')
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

    @Get('user/startupMe')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Retorna os dados da startup vinculada ao usuário logado.', description:
            'Esta rota busca as informações completas da startup associada ao usuário autenticado através do token JWT.',
    })
    async findEnterprise(@CurrentUser() users: { startupId: string, userId: string }) {
        return this.service.findStartup(users.startupId, users.userId)
    }

}