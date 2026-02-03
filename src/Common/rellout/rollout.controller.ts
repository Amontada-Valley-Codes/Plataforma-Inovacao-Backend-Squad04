import {
  Body,
  Controller,
  Param,
  Post,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { RolloutService } from './rollout.service';

import { CreateRolloutEscopoDto } from './dto/create-escopo.dto';
import { CreateRolloutCronogramaDto } from './dto//create-cronograma.dto';
import { CreateRolloutStakeholderDto } from './dto/create-stakeholder.dto';

@ApiTags('Escala – Plano de Rollout')
@Controller('ideias/:ideiaId/rollout')
export class RolloutController {
  constructor(private readonly service: RolloutService) {}

  @Post('escopo')
  @ApiOperation({ summary: 'Definir escopo detalhado da escala' })
  @ApiParam({ name: 'ideiaId', example: 'uuid-da-ideia' })
  @ApiBody({ type: CreateRolloutEscopoDto })
  createEscopo(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: CreateRolloutEscopoDto,
    @Req() req: any,
  ) {
    return this.service.createEscopo(ideiaId, dto, req.user.id);
  }

  @Post('cronograma')
  @ApiOperation({ summary: 'Criar fase do cronograma (Gantt)' })
  @ApiBody({ type: CreateRolloutCronogramaDto })
  createCronograma(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: CreateRolloutCronogramaDto,
    @Req() req: any,
  ) {
    return this.service.createCronograma(ideiaId, dto, req.user.id);
  }

  @Post('stakeholders')
  @ApiOperation({ summary: 'Definir stakeholders do rollout' })
  @ApiBody({ type: CreateRolloutStakeholderDto })
  createStakeholder(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: CreateRolloutStakeholderDto,
    @Req() req: any,
  ) {
    return this.service.createStakeholder(ideiaId, dto, req.user.id);
  }
}
