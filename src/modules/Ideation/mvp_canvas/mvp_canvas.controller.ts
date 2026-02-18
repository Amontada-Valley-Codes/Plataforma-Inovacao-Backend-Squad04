import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { MvpCanvasService } from './mvp_canvas.service';
import { CreateMvpCanvasDto } from './dto/create-mvp_canva.dto';
import { UpdateMvpCanvasDto } from './dto/update-mvp_canva.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('MVP Canvas')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('mvp-canvas')
export class MvpCanvasController {
  constructor(private readonly service: MvpCanvasService) { }

  @Post(':challengeId')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiOperation({
    summary: 'Criar MVP Canvas',
    description: 'Cria um MVP Canvas com seus KPIs vinculados ao desafio',
  })
  @ApiParam({
    name: 'challengeId',
    description: 'ID do desafio',
    type: String,
  })
  @ApiBody({ type: CreateMvpCanvasDto })
  @ApiResponse({ status: 201, description: 'MVP Canvas criado com sucesso' })
  async create(
    @Param('challengeId') challengeId: string,
    @Body() dto: CreateMvpCanvasDto,
  ) {
    return await this.service.create(challengeId, dto);
  }


  @Get()
  @ApiOperation({
    summary: 'Listar MVP Canvas',
    description: 'Lista todos os MVP Canvas cadastrados',
  })
  @ApiResponse({ status: 200, description: 'Lista de MVP Canvas' })
  async findAll() {
    return await this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar MVP Canvas por ID',
    description: 'Retorna um MVP Canvas específico pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do MVP Canvas',
    example: 'a3f1b7d2-1234-4e89-9a12-abcdef123456',
  })
  @ApiResponse({ status: 200, description: 'MVP Canvas encontrado' })
  @ApiResponse({ status: 404, description: 'MVP Canvas não encontrado' })
  async findOne(@Param('id') id: string) {
    return await this.service.findOne(id);
  }

  @Put(':id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiOperation({
    summary: 'Atualizar MVP Canvas',
    description: 'Atualiza os dados de um MVP Canvas existente',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do MVP Canvas',
  })
  @ApiBody({ type: UpdateMvpCanvasDto })
  @ApiResponse({ status: 200, description: 'MVP Canvas atualizado com sucesso' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMvpCanvasDto,
  ) {
    return await this.service.update(id, dto);
  }

  
  @Get(':id/score-details')
  @ApiParam({ name: 'id', description: 'ID único (UUID) do desafio', example: 'd290f1ee-6c54-4b01-90e6-d701748f0851', type: String, })
  @ApiOperation({ summary: 'Busca detalhes do Score ICE e configuração de corte' })
  @ApiResponse({ status: 200, description: 'Retorna o score atual e se está acima do corte.' })
  async getScoreDetails(@Param('id') id: string) {
    return this.service.findChallengeWithScore(id);
  }

  @Delete(':id')
  @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'MANAGER')
  @ApiOperation({
    summary: 'Remover MVP Canvas',
    description: 'Remove um MVP Canvas pelo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do MVP Canvas',
  })
  @ApiResponse({ status: 200, description: 'MVP Canvas removido com sucesso' })
  async remove(@Param('id') id: string) {
    return await this.service.remove(id);
  }
}
