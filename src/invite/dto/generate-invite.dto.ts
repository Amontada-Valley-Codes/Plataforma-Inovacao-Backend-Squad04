import { IsEnum, IsEmail, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserType } from '@prisma/client';

export class GenerateInviteDto {
  @ApiProperty({ example: 'avaliador@empresa.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'uuid-da-empresa(ID)' })
  @IsUUID()
  enterpriseId?: string;

  @ApiProperty({ enum: UserType, example: UserType.EVALUATOR })
  @IsEnum(UserType)
  user_type: UserType;
}