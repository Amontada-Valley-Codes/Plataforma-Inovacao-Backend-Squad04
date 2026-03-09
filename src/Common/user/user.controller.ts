import { BadRequestException, Body, Controller, DefaultValuePipe, Delete, Get, HttpException, HttpStatus, Param, ParseIntPipe, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { CompanySector, typeUser } from '@prisma/client';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('user')
export class UserController {
    constructor(private UserService: UserService) { }

    // ATUALIZAR USUÁRIO
    @Roles('ADMINISTRATOR', 'COLLABORATOR', 'MANAGER', 'STARTUP')
    @Put()
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Atualizar um usuário e adicionar  imagem' })
    @ApiBody({
        description: 'Formulário de atualização de usuário',
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', example: 'Flávia' },
                email: { type: 'string', example: 'monteiroflaviaeduarda@gmail.com' },
                phone: { type: 'string', example: '11999999999' },
                password: { type: 'string', example: '123senha' },
                sector: {
                    type: 'string',
                    enum: Object.values(CompanySector),
                    example: CompanySector.OTHER,
                    description: 'Setor da empresa do usuário',
                },
                images: {
                    type: 'string',
                    format: 'binary',
                    description: 'Imagem do usuário (máximo 1 arquivo)',
                },
            },
        },
    })
    @UseInterceptors(
        FileInterceptor('images', {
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
    async updateUser(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: UpdateUserDto,
        @CurrentUser('userId') userId: string
    ) {
        const newImage = file?.buffer;
        return this.UserService.update(userId, body, newImage);
    }

    //* retorna todos os usuarios (admin tem acesso a todos e gestores apenas os de sua empresa)
    @Get()
    @Roles('ADMINISTRATOR', 'MANAGER','INNOVATION_TEAM','STEERING_COMMITTEE')
    @ApiOperation({ summary: 'Listar todos os usuários' })
    async findAll(@CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
        return await this.UserService.findAll(users.enterpriseId, users.type_user);
    }
    //* retorna todos os usuarios em pagianação (admin tem acesso a todos e gestores apenas os de sua empresa)
    @Get('pagination')
    @Roles('ADMINISTRATOR', 'MANAGER','INNOVATION_TEAM','STEERING_COMMITTEE')
    @ApiOperation({ summary: 'Listar todos os usuários' })
    @ApiQuery({ name: 'page', required: true, description: 'Número da página a ser retornada.', type: Number, example: '1' })
    @ApiQuery({ name: 'limit', required: true, description: 'Número de itens por página.', type: Number, example: '10' })
    @ApiResponse({
        status: 200,
        description: 'Lista de usuarios paginadas com sucesso.',
    })
    async findPagination(
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @CurrentUser() users: { enterpriseId: string, type_user: typeUser }
    ) {
        if (page < 1 || limit < 1) {
            throw new HttpException('Os parâmetros de página e limite devem ser maiores que zero.', HttpStatus.BAD_REQUEST);
        }
        return await this.UserService.findAllPagination(page, limit, users.enterpriseId, users.type_user);
    }
    //*retornar um unico usuario por ID
    @Get(':id')
    @Roles('ADMINISTRATOR', 'COLLABORATOR', 'MANAGER')
    @ApiOperation({ summary: 'Buscar usuário pelo ID' })
    @ApiParam({
        name: 'id',
        description: 'ID do usuário a ser buscado',
        type: 'string',
        example: 'a1b2c3d4-1234-5678-90ab-abcdef123456',
    })
    @ApiOkResponse({ description: 'Usuário encontrado com sucesso.', })
    @ApiNotFoundResponse({ description: 'Usuário não encontrado.' })
    findOne(@Param('id') id: string, @CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
        return this.UserService.findOne(id, users.enterpriseId, users.type_user);
    }

    //*deletar usuario
    @Delete(':id')
    @Roles('MANAGER')
    @ApiOperation({ summary: 'Remover usuario por ID' })
    @ApiParam({ name: 'id', description: 'ID do usuario' })
    @ApiResponse({ status: 200, description: 'usuario removido com sucesso.' })
    @ApiResponse({ status: 404, description: 'usuario não encontrado.' })
    remove(@Param('id') id: string, @CurrentUser() users: { enterpriseId: string }) {
        return this.UserService.remove(id, users.enterpriseId);
    }

    @Get('profile/myProfile')
    @ApiOperation({
        summary: 'Retorna os dados do perfil referente ao usuário logado.', description:
            'Esta rota busca as informações completas do usuário autenticado através do token JWT.',
    })
    async ByUser(@CurrentUser() users: { userId: string }) {
        return this.UserService.ByUser(users.userId)
    }
}
