import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { OnePageService } from './one-page.service';
import { IceScoreDto } from './dto/ice-score.dto';
import { VisibilityDto } from './dto/visibility.dto';
import { ImpactEvaluationDto } from './dto/impact-evaluation.dto';
import { ValuePropositionDto } from './dto/value-proposition.dto';

@Controller('one-page/:ideiaId')
export class OnePageController {
  constructor(private service: OnePageService) {}

  @Patch('value-proposition')
  valueProposition(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: ValuePropositionDto,
  ) {
    return this.service.upsertValueProposition(ideiaId, dto);
  }

  @Patch('impact')
  impact(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: ImpactEvaluationDto,
  ) {
    return this.service.updateImpact(ideiaId, dto);
  }

  @Patch('ice')
  ice(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: IceScoreDto,
  ) {
    return this.service.calculateIce(ideiaId, dto);
  }

  @Patch('visibility')
  visibility(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: VisibilityDto,
  ) {
    return this.service.updateVisibility(ideiaId, dto);
  }

  @Get()
  findOne(@Param('ideiaId') ideiaId: string) {
    return this.service.findOne(ideiaId);
  }
}
