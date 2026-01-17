import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';

import { QuestionFormService } from './question_form.service';
import { CreateQuestionFormDto } from './dto/create-question_form.dto';
import { UpdateQuestionFormDto } from './dto/update-question_form.dto';
import { ReorderQuestionFormDto } from './dto/reorder_question_form.dto';

@ApiTags('Form Questions')
@Controller()
export class QuestionFormController {
  constructor(private service: QuestionFormService) { }

  @Post('forms/:formId/questions')
  @ApiOperation({ summary: 'Criar uma pergunta para um formulário' })
  @ApiParam({
    name: 'formId',
    description: 'ID do formulário',
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @ApiBody({ type: CreateQuestionFormDto })
  @ApiResponse({ status: 201, description: 'Pergunta criada com sucesso' })
  @ApiResponse({ status: 404, description: 'Formulário não encontrado' })
  create(
    @Param('formId') formId: string,
    @Body() dto: CreateQuestionFormDto,
  ) {
    return this.service.create(formId, dto);
  }

  @Put('questions/:id')
  @ApiOperation({ summary: 'Atualizar uma pergunta' })
  @ApiParam({
    name: 'id',
    description: 'ID da pergunta',
    example: 'q1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @ApiBody({ type: UpdateQuestionFormDto })
  @ApiResponse({ status: 200, description: 'Pergunta atualizada com sucesso' })
  @ApiResponse({ status: 404, description: 'Pergunta não encontrada' })
  update(@Param('id') id: string, @Body() dto: UpdateQuestionFormDto) {
    return this.service.update(id, dto);
  }

  @Delete('questions/:id')
  @ApiOperation({ summary: 'Remover uma pergunta' })
  @ApiParam({
    name: 'id',
    description: 'ID da pergunta',
    example: 'q1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @ApiResponse({ status: 200, description: 'Pergunta removida com sucesso' })
  @ApiResponse({ status: 404, description: 'Pergunta não encontrada' })
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }

  @Put(':formId/reorder')
  @ApiOperation({
    summary: 'Reordenar perguntas do formulário',
    description:
      'Reordena as perguntas de um formulário. ' +
      'Usado geralmente em funcionalidades de drag-and-drop.',
  })
  @ApiParam({
    name: 'formId',
    description: 'ID do formulário',
    example: '6c6a0f1d-5fb0-48fe-90b1-423d69cb1126',
  })
@ApiBody({
  type: ReorderQuestionFormDto,
})
  @ApiResponse({
    status: 200,
    description: 'Perguntas reordenadas com sucesso',
    schema: {
      example: {
        success: true,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Questões inválidas ou não pertencem ao formulário',
  })
  @ApiResponse({
    status: 404,
    description: 'Formulário não encontrado',
  })
  reorder(
    @Param('formId') formId: string,
    @Body() dto: ReorderQuestionFormDto,
  ) {
    return this.service.reorder(formId, dto);
  }

}
