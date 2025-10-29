import { IsEmail, IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { typeUser } from '@prisma/client';

export class InviteDto {
    @ApiProperty({
        example: 'user@example.com',
        description: 'Email do usuário a ser convidado',
    })
    @IsEmail({}, { message: 'Email inválido' })
    email: string;

    @ApiProperty({ example: '11999999999', description: 'Telefone do usuário (apenas números, ex: 11999999999)' })
    @IsString()
    @Matches(
        /^(\+?\d{1,3}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{7,}$/,
        {
            message: 'O telefone deve conter apenas números, espaços, parênteses ou hífens. Ex: +55 11 91234-5678',
        },
    )
    phone?: string;

    @ApiProperty({
        enum: typeUser,
        example: typeUser.MANAGER,
        description: 'Tipo de usuário a ser criado com este convite',
    })
    @IsEnum(typeUser, { message: 'Tipo de usuário inválido' })
    type_user: typeUser;
}
