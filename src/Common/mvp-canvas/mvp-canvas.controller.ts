import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

import { MvpCanvasService } from './mvp-canvas.service';
import { CreateMvpCanvasDto } from './dto/create-canvas.dto';
import { UpdateMvpCanvasDto } from './dto/update-canvas.dto';

@ApiTags('MVP Canvas')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('mvp-canvas')
export class MvpCanvasController {
  constructor(private readonly service: MvpCanvasService) {}

  @Post(':ideiaId')
  @ApiOperation({ summary: 'Criar MVP Canvas para uma ideia' })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiBody({ type: CreateMvpCanvasDto })
  @ApiResponse({
    status: 201,
    description: 'MVP Canvas criado com sucesso',
  })
  create(
    @Param('ideiaId') ideiaId: string,
    @Body() body: CreateMvpCanvasDto,
    @Req() req: any,
  ) {
    return this.service.create(ideiaId, {
      ...body,
      funcionalidades: body.funcionalidades.join(', '),
      alteradoPor: req.user.id,
    });
  }

  @Get(':ideiaId')
  @ApiOperation({ summary: 'Buscar MVP Canvas de uma ideia' })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiResponse({
    status: 200,
    description: 'MVP Canvas encontrado',
  })
  find(@Param('ideiaId') ideiaId: string) {
    return this.service.findByIdeia(ideiaId);
  }

  @Put(':ideiaId')
  @ApiOperation({ summary: 'Atualizar MVP Canvas de uma ideia' })
  @ApiParam({
    name: 'ideiaId',
    description: 'ID da ideia',
    example: 'uuid-da-ideia',
  })
  @ApiBody({ type: UpdateMvpCanvasDto })
  @ApiResponse({
    status: 200,
    description: 'MVP Canvas atualizado com sucesso',
  })
  update(
    @Param('ideiaId') ideiaId: string,
    @Body() body: UpdateMvpCanvasDto,
    @Req() req: any,
  ) {
    return this.service.update(ideiaId, {
      ...body,
      funcionalidades: body.funcionalidades?.join(', '),
      alteradoPor: req.user.id,
    });
  }
}
