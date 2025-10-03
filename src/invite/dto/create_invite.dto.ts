import { IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { typeUser } from '@prisma/client';

export class InviteDto {
    @ApiProperty({
        example: 'user@example.com',
        description: 'Email do usuário a ser convidado',
    })
    @IsEmail({}, { message: 'Email inválido' })
    email: string;

    @ApiProperty({
        enum: typeUser,
        example: typeUser.MANAGER,
        description: 'Tipo de usuário a ser criado com este convite',
    })
    @IsEnum(typeUser, { message: 'Tipo de usuário inválido' })
    type_user: typeUser;
}
