import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateFormDto {
  @ApiProperty({
    description: 'ID do desafio',
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ab',
  })
  @IsString()
  challengeId: string;
}
