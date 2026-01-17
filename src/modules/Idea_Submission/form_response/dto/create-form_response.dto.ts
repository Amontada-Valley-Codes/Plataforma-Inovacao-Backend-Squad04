import { ApiProperty } from '@nestjs/swagger';

class AnswerDto {
  @ApiProperty({
    description: 'ID da pergunta',
    example: 'question_123',
  })
  questionId: string;

  @ApiProperty({
    description: 'Resposta fornecida para a pergunta',
    example: 'Sim',
  })
  value: string;
}

export class CreateFormResponseDto {
  @ApiProperty({
    description: 'Lista de respostas do formulário',
    type: [AnswerDto],
    example: [
      {
        questionId: 'question_123',
        value: 'Sim',
      },
      {
        questionId: 'question_456',
        value: 'Não',
      },
    ],
  })
  answers: AnswerDto[];
}
