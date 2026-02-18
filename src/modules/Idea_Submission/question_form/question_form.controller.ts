import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Put,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { QuestionFormService } from './question_form.service';
import { CreateQuestionFormDto } from './dto/create-question_form.dto';
import { ReorderQuestionsDto } from './dto/reorder_question_form.dto';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@ApiTags('Question Form')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('question-forms')
export class QuestionFormController {
  constructor(private readonly service: QuestionFormService) { }

  @Post(':id')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Criar uma pergunta do formulário',
    description:
      'Cria uma nova pergunta vinculada a uma versão específica do formulário.',
  })
  @ApiBody({ type: CreateQuestionFormDto })
  @ApiResponse({
    status: 201,
    description: 'Pergunta criada com sucesso',
  })
  @ApiParam({
    name: 'id', description: 'ID da versão do formulario'
  })
  async create(@Param('id') id: string, @Body() dto: CreateQuestionFormDto) {
    return await this.service.create(id, dto);
  }

  @Get('version/:versionId')
  @ApiOperation({
    summary: 'Listar perguntas por versão do formulário',
    description:
      'Retorna todas as perguntas de uma versão do formulário, ordenadas pelo campo order.',
  })
  @ApiParam({
    name: 'versionId',
    description: 'ID da versão do formulário',
    example: 'uuid-da-versao',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de perguntas retornada com sucesso',
  })
  findByVersion(@Param('versionId') versionId: string) {
    return this.service.findByVersion(versionId);
  }

  @Put(':id')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Atualizar uma pergunta',
    description:
      'Atualiza parcialmente os dados de uma pergunta do formulário.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID da pergunta',
    example: 'uuid-da-pergunta',
  })
  @ApiBody({
    schema: {
      example: {
        title: 'Qual é a sua idade atual?',
        required: false,
        order: 2,
        options: { min: 0, max: 100 },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Pergunta atualizada com sucesso',
  })
  update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateQuestionFormDto>,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  @ApiOperation({
    summary: 'Excluir uma pergunta',
    description: 'Remove uma pergunta do formulário pelo ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID da pergunta',
    example: 'uuid-da-pergunta',
  })
  @ApiResponse({
    status: 200,
    description: 'Pergunta removida com sucesso',
  })
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }


  @Patch('questions/reorder')
  @Roles('MANAGER', 'INNOVATION_TEAM')
  reorder(@Body() dto: ReorderQuestionsDto) {
    return this.service.reorderQuestions(dto);
  }
}
