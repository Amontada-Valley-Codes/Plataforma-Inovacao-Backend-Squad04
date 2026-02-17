import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BuyMaterializationService } from './buy-materialization.service';
import { CreateBuyMaterializationDto } from './dto/create-buy-materialization.dto';
import { UpdateBuyMaterializationDto } from './dto/update-buy-materialization.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { CreateBuyMaterializationBodyDto } from './dto/create-buy-materialization-body.dto';
import { UpdateBuyMaterializationBodyDto } from './dto/update-buy-materialization-Body.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

const pdfFileInterceptor = FilesInterceptor('edital', 1, {
  limits: {
    files: 1,
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.pdf'];
    const ext = extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(
        new BadRequestException('Apenas arquivos PDF são permitidos'),
        false,
      );
    }
  },
});

@ApiTags('Buy Materialization')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('buy-materialization')
export class BuyMaterializationController {
  constructor(private readonly service: BuyMaterializationService) { }

  @Post(':challengeId')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @UseInterceptors(pdfFileInterceptor)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Criar edital de materialização Buy' })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    type: String,
  })
  @ApiResponse({
    status: 201,
    description: 'Edital criado com sucesso',
  })
  @ApiBadRequestResponse({
    description: 'Dados inválidos ou arquivo fora do padrão',
  })
  @ApiBody({ type: CreateBuyMaterializationBodyDto })
  async create(
    @Param('challengeId') challengeId: string,
    @Body() dto: CreateBuyMaterializationDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!challengeId?.trim()) {
      throw new BadRequestException('challengeId inválido');
    }

    if (!files?.length) {
      throw new BadRequestException('O upload do edital em PDF é obrigatório');
    }

    return this.service.create(challengeId, dto, files[0]);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os editais Buy' })
  async findAll() {
    return await this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar edital Buy por ID' })
  @ApiParam({ name: 'id', type: String })
  async findOne(@Param('id') id: string) {
    return await this.service.findOne(id);
  }

  @Get("challenge:challengerId")
  @ApiOperation({ summary: "buscar materialização de um desafio especifico!" })
  @ApiParam({ name: "challengerId", type: String })
  async findChallenge(@Param("challengerId") challengerId: string) {
    return await this.service.findChallenge(challengerId)
  }

  @Put(':id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @UseInterceptors(pdfFileInterceptor)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Atualizar edital Buy' })
  @ApiParam({
    name: 'id',
    description: 'ID do edital',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Edital atualizado com sucesso',
  })
  @ApiBadRequestResponse({
    description: 'Dados inválidos ou arquivo fora do padrão',
  })
  @ApiBody({ type: UpdateBuyMaterializationBodyDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBuyMaterializationDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    return await this.service.update(id, dto, files?.[0]);
  }

  @Delete(':id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiOperation({ summary: 'Excluir edital Buy' })
  @ApiOkResponse({ description: 'Edital removido com sucesso' })
  async remove(@Param('id') id: string) {
    return await this.service.remove(id);
  }
}
