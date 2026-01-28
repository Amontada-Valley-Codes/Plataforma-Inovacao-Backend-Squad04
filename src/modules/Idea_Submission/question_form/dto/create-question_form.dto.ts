import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType } from '@prisma/client';
import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateQuestionFormDto {
  @ApiProperty({
    description: 'Título da pergunta exibida no formulário',
    example: 'Qual é a sua idade?',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Tipo da pergunta',
    enum: QuestionType,
    example: QuestionType.NUMBER,
  })
  @IsEnum(QuestionType)
  @IsNotEmpty()
  type: QuestionType;

  @ApiPropertyOptional({
    description: 'Indica se a pergunta é obrigatória',
    example: true,
    default: false,
  })
  @IsBoolean()
  @IsNotEmpty()
  required?: boolean;

  @ApiPropertyOptional({
    description:
      'Opções adicionais da pergunta (usado para SELECT, OPTION ou CHECKBOX)',
    example: {
      options: ['Opção 1', 'Opção 2', 'Opção 3'],
    },
  })
  @IsOptional()
  options?: any;

  @ApiProperty({
    description: 'ID da versão do formulário à qual a pergunta pertence',
    example: 'a3f1b9e4-7f12-4b89-9a2c-1f8a9c4d1234',
  })
  @IsString()
  @IsNotEmpty()
  versionId: string;
}


