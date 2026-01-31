import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsString,
  IsUUID,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

class QuestionAnswerDto {
  @ApiProperty({
    description: 'ID da pergunta respondida',
    example: 'b1a7c6f4-9c21-4f4b-9b63-8e7a9a5f3d12',
  })
  @IsUUID()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({
    description: 'Valor da resposta da pergunta',
    example: '25',
  })
  @IsString()
  @IsNotEmpty()
  value: string;
}

export class CreateFormResponseDto {
  @ApiProperty({
    description: 'ID do formulário vinculado ao desafio',
    example: 'f9a2d7c1-3b5e-4a88-9d1f-7e8a2b3c4d56',
  })
  @IsUUID()
  @IsNotEmpty()
  challengeFormId: string;

  @ApiProperty({
    description: 'Lista de respostas para as perguntas do formulário',
    type: [QuestionAnswerDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => QuestionAnswerDto)
  answers: QuestionAnswerDto[];
}
