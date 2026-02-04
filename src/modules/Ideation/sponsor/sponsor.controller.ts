import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { SponsorService } from './sponsor.service';
import { CreateSponsorDto } from './dto/create-sponsor.dto';
import { UpdateSponsorDto } from './dto/update-sponsor.dto';

@ApiTags('Sponsors')
@Controller('sponsors')
export class SponsorController {
  constructor(private readonly sponsorService: SponsorService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar sponsor',
    description: 'Vincula um usuário como sponsor de um desafio',
  })
  @ApiResponse({
    status: 201,
    description: 'Sponsor criado com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Desafio ou usuário não encontrado',
  })
  create(@Body() dto: CreateSponsorDto) {
    return this.sponsorService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar sponsors',
    description: 'Retorna a lista de todos os sponsors cadastrados',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de sponsors retornada com sucesso',
  })
  findAll() {
    return this.sponsorService.findAll();
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Atualizar sponsor',
    description: 'Atualiza o vínculo de sponsor com desafio e usuário',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do sponsor',
    example: 'b1234567-89ab-cdef-0123-456789abcdef',
  })
  @ApiResponse({
    status: 200,
    description: 'Sponsor atualizado com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Sponsor, desafio ou usuário não encontrado',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSponsorDto,
  ) {
    return this.sponsorService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Remover sponsor',
    description: 'Remove um sponsor pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do sponsor',
    example: 'b1234567-89ab-cdef-0123-456789abcdef',
  })
  @ApiResponse({
    status: 200,
    description: 'Sponsor removido com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Sponsor não encontrado',
  })
  remove(@Param('id') id: string) {
    return this.sponsorService.remove(id);
  }
}
