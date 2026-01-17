import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { QuestionType } from '@prisma/client';

export class CreateQuestionFormDto {
  @ApiProperty({
    description: 'Título da pergunta',
    example: 'Qual é a sua idade?',
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Tipo da pergunta',
    enum: QuestionType,
    example: QuestionType.TEXT,
  })
  @IsEnum(QuestionType)
  type: QuestionType;

  @ApiPropertyOptional({
    description: 'Indica se a pergunta é obrigatória',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  required?: boolean;

  // @ApiProperty({
  //   description: 'Ordem da pergunta no formulário',
  //   example: 1,
  // })
  // @IsInt()
  // order: number;

  @ApiPropertyOptional({
    description: 'Opções da pergunta (ex: múltipla escolha)',
    example: ['Opção A', 'Opção B'],
  })
  @IsOptional()
  options?: any;
}
