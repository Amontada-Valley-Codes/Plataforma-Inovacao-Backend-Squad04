import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';

export class RequestPasswordResetDto {
    @ApiProperty({
        description: 'E-mail do usuário que deseja redefinir a senha',
        example: 'usuario@example.com',
    })
    @IsEmail()
    email: string;

    @ApiProperty({ example: '11999999999', description: 'Telefone do usuário (apenas números, ex: 11999999999)' })
    @IsString()
    @IsNotEmpty({ message: 'O telefone é obrigatório.' })
    @Matches(/^(\+?\d{1,3}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{7,}$/,
        {
            message: 'O telefone deve conter apenas números, espaços, parênteses ou hífens. Ex: +55 11 91234-5678',
        },
    )
    phone: string;
}