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
  UseInterceptors,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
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
@Controller('buy-materialization')
export class BuyMaterializationController {
  constructor(private readonly service: BuyMaterializationService) { }

  @Post(':challengeId')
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
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar edital Buy por ID' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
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
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBuyMaterializationDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    return this.service.update(id, dto, files?.[0]);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir edital Buy' })
  @ApiOkResponse({ description: 'Edital removido com sucesso' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
