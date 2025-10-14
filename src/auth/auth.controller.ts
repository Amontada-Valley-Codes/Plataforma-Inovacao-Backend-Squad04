import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, UploadedFiles, UseInterceptors } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiConsumes, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";
import { RegisterUserDto } from "./dto/register-user.dto";
import { CloudinaryService } from "./types/cloudinary.service";
import { FilesInterceptor } from "@nestjs/platform-express";
import { extname } from "path";
import { UpdateUserDto } from "./dto/update-user.dto";
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private readonly cloudinaryService: CloudinaryService) { }

  @Post('login')
  @ApiBody({ type: LoginDto })
  @ApiOperation({ summary: 'Logar usuarios' })
  @ApiCreatedResponse({ description: 'Usuário logado com sucesso.' })
  @ApiConflictResponse({ description: 'Email ou senha incorretos.' })
  async login(@Body() credenciais: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(credenciais);
  }

  @Post('register')
  @UseInterceptors(
    FilesInterceptor('images', 1, {
      limits: {
        files: 3,
        fileSize: 2 * 1024 * 1024, // 2MB
      },
      fileFilter: (req, file, cb) => {
        const allowedExtensions = ['.jpg', '.jpeg', '.png'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowedExtensions.includes(ext)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Apenas arquivos JPG, JPEG e PNG são permitidos!'), false);
        }
      },
    }),
  )
  @ApiOperation({ summary: 'Registrar usuarios' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'formulário criação de local',
    schema: {
      type: 'object',
      required: ['name', 'email', 'phone', 'password', 'token', 'images'],
      properties: {
        name: { type: 'string', example: 'flávia' },
        email: { type: 'string', example: 'monteiroflaviaeduarda2gmail.com' },
        phone: { type: 'string', example: '11999999999' },
        password: { type: 'string', example: 'senha123' },
        token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'},
         images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Máximo de 1 imagem',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Usuário registrado com sucesso.' })
  @ApiConflictResponse({ description: 'Email já está em uso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  async register(@Body() data: RegisterUserDto,@UploadedFiles() files: Express.Multer.File[]) {
      if (!files || files.length === 0) {
      throw new BadRequestException('Pelo menos uma foto precisa ser enviada');
    }
       const imagensUrl = await Promise.all(
      files.map(
        (file) => this.cloudinaryService.uploadImage(file.buffer)
      )
    )
      return this.authService.register({
      ...data,
      images: imagensUrl
    })
  }

    //ATUALIZAR LOCAL
  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Atualizar um usuario e suas imagens' })
  @ApiBody({
    description: 'formulário atualização de usuario',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'flávia' },
        email: { type: 'string', example: 'monteiroflaviaeduarda2gmail.com' },
        phone: { type: 'string', example: '11999999999' },
         images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Máximo de 1 imagem',
        },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('images', 1, {
      limits: {
        files: 1,
        fileSize: 2 * 1024 * 1024, // 2MB
      },
      fileFilter: (req, file, cb) => {
        const allowedExtensions = ['.jpg', '.jpeg', '.png'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowedExtensions.includes(ext)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Apenas arquivos JPG, JPEG e PNG são permitidos!'), false);
        }
      },
    }),
  )
  async updatePlace(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: UpdateUserDto,
  ) {
    const newImages = files?.map(file => file.buffer);
    return this.authService.update(id, body, newImages);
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
    return await this.authService.findAll();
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
    return this.authService.findOne(id);
  }

      @Delete(':id')
      @ApiOperation({ summary: 'Remover usuario por ID' })
      @ApiParam({ name: 'id', description: 'ID do usuario' })
      @ApiResponse({ status: 200, description: 'usuario removido com sucesso.' })
      @ApiResponse({ status: 404, description: 'usuario não encontrado.' })
      remove(@Param('id') id: string) {
          return this.authService.remove(id);
      }
  
}

