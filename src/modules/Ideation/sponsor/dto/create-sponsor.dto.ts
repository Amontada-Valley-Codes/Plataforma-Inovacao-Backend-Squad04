import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateSponsorDto {
  @ApiProperty({
    description: 'ID do desafio ao qual o sponsor será vinculado',
    example: 'f333f169-4d32-4058-bfc4-545d0fb4d2d9',
  })
  @IsString()
  @IsUUID()
  challengeId: string;

  @ApiProperty({
    description: 'ID do usuário que será o sponsor do desafio',
    example: 'a12b4567-c890-4def-8123-456789abcdef',
  })
  @IsString()
  @IsUUID()
  userId: string;
}

