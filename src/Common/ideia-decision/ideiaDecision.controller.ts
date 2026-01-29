import {
  Controller,
  Param,
  Post,
  Body,
  Req,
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
import { IdeaDecisionService } from './ideiadecision.service';
import { DecideIdeaDto } from './dto/decideIdeia.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Ideas - Decision')
@ApiBearerAuth()
@Controller('ideias')
// @UseGuards(AuthGuard('jwt'))
export class IdeaDecisionController {
  constructor(private readonly service: IdeaDecisionService) {}

  @Post(':id/decision')
  @ApiOperation({
    summary: 'Decidir uma ideia',
    description:
      'Permite que o Escritório de Transformação aprove, rejeite ou solicite ajustes em uma ideia.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID da ideia que será decidida',
    example: 'c9a1e5b2-1234-4f8a-9d3b-abc123456789',
  })
  @ApiBody({
    type: DecideIdeaDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Decisão registrada com sucesso',
  })
  @ApiResponse({
    status: 400,
    description: 'Justificativa obrigatória para rejeição ou ajuste',
  })
  @ApiResponse({
    status: 403,
    description:
      'Usuário não autorizado (apenas Escritório de Transformação)',
  })
  @ApiResponse({
    status: 404,
    description: 'Ideia não encontrada',
  })
  decide(
    @Param('id') ideiaId: string,
    @Body() dto: DecideIdeaDto,
    @CurrentUser() user
    // @Req() req: any,
  ) {
    // const user = req.user;

    return this.service.decideIdea(
      ideiaId,
      user.id,
      user.type_user,
      dto,
    );
  }
}
