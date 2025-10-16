import { ApiProperty } from '@nestjs/swagger';
import { Context } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class CreateCommentFunnelDto {
  @ApiProperty({
    example: 'Revisar documentação.',
    description: 'comentário sobre tópico da etapa do funil.',
  })
  @IsString()
  @IsNotEmpty()
  comment: string;


  @ApiProperty({
    example: 'DESCRIPTION',
    enum: Context,
    description: 'Em que "tag" o comentario vai ser atribuido.',
  })
  @IsEnum(Context)
  context: Context;
}