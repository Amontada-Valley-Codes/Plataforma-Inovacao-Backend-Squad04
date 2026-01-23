import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsUUID,
  ArrayMinSize,
} from 'class-validator';

export class ReorderQuestionsDto {
  @ApiProperty({
    description: 'ID da versão do template do formulário',
    example: 'b1a7c6f4-9c21-4f4b-9b63-8e7a9a5f3d12',
  })
  @IsUUID()
  @IsNotEmpty()
  versionId: string;

  @ApiProperty({
    description:
      'Lista de IDs das questões na ordem final desejada',
    example: [
      'a3f1d9e2-7b44-4b8c-9f11-1c8e2a9c1234',
      'c9b2a1e4-5d67-4a99-bf44-9a8e1b2c5678',
      'f1e2d3c4-9a8b-7c6d-5e4f-3a2b1c0d9999',
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  questionIds: string[];
}
