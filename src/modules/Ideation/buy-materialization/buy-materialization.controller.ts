import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BuyMaterializationService } from './buy-materialization.service';
import { CreateBuyMaterializationDto } from './dto/create-buy-materialization.dto';
import { UpdateBuyMaterializationDto } from './dto/update-buy-materialization.dto';

@ApiTags('Buy Materialization')
@Controller('buy-materialization')
export class BuyMaterializationController {
  constructor(private readonly service: BuyMaterializationService) { }

  @Post(':challengeId')
  @ApiOperation({ summary: 'Criar edital de materialização Buy' })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    type: String,
  })
  @ApiBody({ type: CreateBuyMaterializationDto })
  @ApiResponse({ status: 201, description: 'Edital do Desafio criado com sucesso' })
  create(@Param('challengeId') challengeId, @Body() dto: CreateBuyMaterializationDto) {
    return this.service.create(challengeId, dto);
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
  @ApiOperation({ summary: 'Atualizar edital Buy' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBuyMaterializationDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir edital Buy' })
  @ApiOkResponse()
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
