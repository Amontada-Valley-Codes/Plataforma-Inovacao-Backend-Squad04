import {
  Controller,
  Get,
  Post,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';

import { FormResponseService } from './form_response.service';
import { CreateFormResponseDto } from './dto/create-form_response.dto';
import { UpdateFormResponseDto } from './dto/update-form_response.dto';

@ApiTags('Form Responses')
@Controller('forms/:formId/responses')
export class FormResponseController {
  constructor(private service: FormResponseService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar respostas para um formulário',
    description: 'Cria um conjunto de respostas vinculadas a um formulário específico',
  })
  @ApiParam({
    name: 'formId',
    description: 'ID do formulário',
    example: 'form_123',
  })
  @ApiBody({
    type: CreateFormResponseDto,
    description: 'Dados das respostas do formulário',
  })
  @ApiCreatedResponse({
    description: 'Respostas criadas com sucesso',
  })
  create(
    @Param('formId') formId: string,
    @Body() dto: CreateFormResponseDto,
  ) {
    return this.service.create(formId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar respostas de um formulário',
    description: 'Retorna todas as respostas associadas a um formulário',
  })
  @ApiParam({
    name: 'formId',
    description: 'ID do formulário',
    example: 'form_123',
  })
  @ApiOkResponse({
    description: 'Lista de respostas retornada com sucesso',
  })
  list(@Param('formId') formId: string) {
    return this.service.listByForm(formId);
  }
}
