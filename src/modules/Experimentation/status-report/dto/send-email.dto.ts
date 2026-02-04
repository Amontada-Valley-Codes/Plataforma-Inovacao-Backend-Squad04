import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEmail, ArrayNotEmpty } from 'class-validator';

export class SendEmailDto {
  @ApiProperty({
    description: 'Lista de endereços de e-mail que irão receber o Status Report da PoC ',
    example: ['user1@email.com', 'user2@email.com'],
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsEmail({}, { each: true })
  emails: string[];
}
