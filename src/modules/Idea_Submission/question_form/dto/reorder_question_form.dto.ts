import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class QuestionOrderDto {
  @ApiProperty({
    description: 'ID da pergunta',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Nova posição da pergunta no formulário',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  order: number;
}

export class ReorderQuestionFormDto {
  @ApiProperty({
    description: 'Lista com a nova ordem das perguntas',
    type: () => [QuestionOrderDto],
    example: [
      {
        id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        order: 1,
      },
      {
        id: 'b2c3d4e5-f678-9012-abcd-ef1234567891',
        order: 2,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOrderDto)
  orders: QuestionOrderDto[];
}
