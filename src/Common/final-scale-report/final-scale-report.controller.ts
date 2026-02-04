import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';

import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { FinalScaleReportService } from './final-scale-report.service';
import { CreateFinalScaleReportDto } from './dto/create-final-scale-report.dto';

@ApiTags('Final Scale Report')
@Controller('ideias/:ideiaId/final-scale-report')
export class FinalScaleReportController {
  constructor(
    private readonly finalScaleReportService: FinalScaleReportService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create final scale report',
    description:
      'Creates the final executive summary for scale. The idea must be approved and all criteria must be true.',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'Ideia ID',
    example: 'uuid',
  })
  @ApiCreatedResponse({
    description: 'Final scale report successfully created',
  })
  @ApiBadRequestResponse({
    description:
      'Ideia not approved, report already exists, or criteria not satisfied',
  })
  create(
    @Param('ideiaId') ideiaId: string,
    @Body() dto: CreateFinalScaleReportDto,
  ) {
    return this.finalScaleReportService.create(ideiaId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get final scale report by ideia',
  })
  @ApiParam({
    name: 'ideiaId',
    description: 'Ideia ID',
    example: 'uuid',
  })
  @ApiOkResponse({
    description: 'Final scale report found',
  })
  findOne(@Param('ideiaId') ideiaId: string) {
    return this.finalScaleReportService.findByIdeia(ideiaId);
  }
}
