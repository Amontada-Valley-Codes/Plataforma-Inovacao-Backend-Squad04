import { BadRequestException, Body, Controller, Delete, Get, Param, Put, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('user')
export class UserController {
    constructor(private UserService: UserService) { }

    // ATUALIZAR USUÁRIO
    @Roles('ADMINISTRATOR','COMMON','EVALUATOR','MANAGER')
    @Put(':id')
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
        @Param('id') id: string,
        @UploadedFile() file: Express.Multer.File,
        @Body() body: UpdateUserDto,
    ) {
        const newImage = file?.buffer;
        return this.UserService.update(id, body, newImage);
    }


    @Get()
    @ApiOperation({ summary: 'Listar todos os usuários' })
    @ApiOkResponse({
        description: 'Lista retornada com sucesso.',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: 'a1b2c3d4-1234-5678-90ab-abcdef123456' },
                    name: { type: 'string', example: 'Flávia Monteiro' },
                    email: { type: 'string', example: 'flavia@email.com' },
                    phone: { type: 'string', example: '11999999999' },
                    createdAt: { type: 'string', format: 'date-time', example: '2025-10-14T17:00:00.000Z' },
                    images: {
                        type: 'array',
                        items: { type: 'string', example: 'https://res.cloudinary.com/exemplo/image.jpg' },
                    },
                },
            },
        },
    })
    async findAll() {
        return await this.UserService.findAll();
    }
    @Get(':id')
    @ApiOperation({ summary: 'Buscar usuário pelo ID' })
    @ApiParam({
        name: 'id',
        description: 'ID do usuário a ser buscado',
        type: 'string',
        example: 'a1b2c3d4-1234-5678-90ab-abcdef123456',
    })
    @ApiOkResponse({
        description: 'Usuário encontrado com sucesso.',
        schema: {
            type: 'object',
            properties: {
                id: { type: 'string', example: 'a1b2c3d4-1234-5678-90ab-abcdef123456' },
                name: { type: 'string', example: 'Flávia Monteiro' },
                email: { type: 'string', example: 'flavia@email.com' },
                phone: { type: 'string', example: '11999999999' },
                createdAt: { type: 'string', format: 'date-time', example: '2025-10-14T17:00:00.000Z' },
                images: {
                    type: 'array',
                    items: { type: 'string', example: 'https://res.cloudinary.com/exemplo/image.jpg' },
                },
            },
        },
    })
    @ApiNotFoundResponse({ description: 'Usuário não encontrado.' })
    findOne(@Param('id') id: string) {
        return this.UserService.findOne(id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover usuario por ID' })
    @ApiParam({ name: 'id', description: 'ID do usuario' })
    @ApiResponse({ status: 200, description: 'usuario removido com sucesso.' })
    @ApiResponse({ status: 404, description: 'usuario não encontrado.' })
    remove(@Param('id') id: string) {
        return this.UserService.remove(id);
    }

}
