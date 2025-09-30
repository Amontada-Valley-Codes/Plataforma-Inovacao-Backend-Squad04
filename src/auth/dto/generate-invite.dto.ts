import { IsEnum, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { typeUser } from '@prisma/client';

export class GenerateInviteDto {
  @ApiProperty({ example: 'avaliador@empresa.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ enum: typeUser, example: typeUser.MANAGER })
  @IsEnum(typeUser)
  type_user: typeUser;
}