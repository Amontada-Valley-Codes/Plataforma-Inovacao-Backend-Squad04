import { IsEnum, IsString, IsNotEmpty, IsOptional, IsEmail, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { typeUser } from '@prisma/client';

export class GenerateInviteDto {
  @ApiProperty({ example: 'avaliador@empresa.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'uuid-da-empresa' })
  @IsUUID()
  enterpriseId?: string;

  @ApiProperty({ enum: typeUser, example: typeUser.GESTOR })
  @IsEnum(typeUser)
  type_user: typeUser;
}