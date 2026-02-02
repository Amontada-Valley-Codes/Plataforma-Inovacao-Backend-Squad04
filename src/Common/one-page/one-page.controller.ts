import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';

import { OnePageService } from './one-page.service';
import { IceScoreDto } from './dto/ice-score.dto';
import { VisibilityDto } from './dto/visibility.dto';
import { ImpactEvaluationDto } from './dto/impact-evaluation.dto';
import { ValuePropositionDto } from './dto/value-proposition.dto';

@ApiTags('One Page')
@Controller('one-page/:ideiaId')
export class OnePageController {
  constructor(private service: OnePageService) {}

  @Patch('value-proposition')
  @ApiOperation({
    summary: 'Cadastrar ou atualizar proposta de valor da ideia',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiBody({ type: ValuePropositionDto })
  @ApiResponse({ status: 200, description: 'Proposta de valor salva com sucesso' })
  valueProposition(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: ValuePropositionDto,
  ) {
    return this.service.upsertValueProposition(ideiaId, dto);
  }

  @Patch('impact')
  @ApiOperation({
    summary: 'Avaliar impacto da ideia',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiBody({ type: ImpactEvaluationDto })
  @ApiResponse({ status: 200, description: 'Impacto atualizado com sucesso' })
  impact(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: ImpactEvaluationDto,
  ) {
    return this.service.updateImpact(ideiaId, dto);
  }

  @Patch('ice')
  @ApiOperation({
    summary: 'Calcular score ICE da ideia',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiBody({ type: IceScoreDto })
  @ApiResponse({ status: 200, description: 'ICE calculado com sucesso' })
  ice(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: IceScoreDto,
  ) {
    return this.service.calculateIce(ideiaId, dto);
  }

  @Patch('visibility')
  @ApiOperation({
    summary: 'Atualizar visibilidade da ideia',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiBody({ type: VisibilityDto })
  @ApiResponse({ status: 200, description: 'Visibilidade atualizada com sucesso' })
  visibility(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: VisibilityDto,
  ) {
    return this.service.updateVisibility(ideiaId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Buscar One Page completa da ideia',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiResponse({ status: 200, description: 'One Page encontrada com sucesso' })
  findOne(@Param('ideiaId') ideiaId: string) {
    return this.service.findOne(ideiaId);
  }
}
