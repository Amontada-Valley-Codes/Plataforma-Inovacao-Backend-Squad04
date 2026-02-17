import {
  Controller,
  Post,
  Get,
  Body,
  Param,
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
import { FormResponseService } from './form_response.service';
import { CreateFormResponseDto } from './dto/create-form_response.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Form Response')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('form-responses')
export class FormResponseController {
  constructor(private readonly service: FormResponseService) { }

  @Post()
  @ApiOperation({
    summary: 'Enviar resposta de formulário',
    description:
      'Cria uma resposta de formulário vinculada a um desafio, incluindo as respostas de cada pergunta.',
  })
  @ApiBody({
    type: CreateFormResponseDto,
    examples: {
      example1: {
        summary: 'Envio de resposta',
        value: {
          challengeFormId: 'uuid-do-challenge-form',
          answers: [
            {
              questionId: 'uuid-da-pergunta-1',
              value: '25',
            },
            {
              questionId: 'uuid-da-pergunta-2',
              value: 'Masculino',
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Resposta do formulário enviada com sucesso',
  })
  create(@Body() dto: CreateFormResponseDto) {
    return this.service.create(dto);
  }

  @Get('challenge-form/:challengeFormId')
  @ApiOperation({
    summary: 'Listar respostas de um formulário',
    description:
      'Retorna todas as respostas enviadas para um formulário de desafio específico.',
  })
  @ApiParam({
    name: 'challengeFormId',
    description: 'ID do formulário vinculado ao desafio',
    example: 'uuid-do-challenge-form',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de respostas retornada com sucesso',
  })
  findByChallengeForm(
    @Param('challengeFormId') challengeFormId: string,
  ) {
    return this.service.findByChallengeForm(challengeFormId);
  }
}
