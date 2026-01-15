import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';

export class ResetPasswordDto {
    @ApiProperty({
        description: 'E-mail do usuário que está redefinindo a senha',
        example: 'usuario@example.com',
    })
    @IsEmail({}, { message: 'E-mail inválido' })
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

    @ApiProperty({
        description: 'Nova senha que será definida para o usuário',
        example: 'NovaSenhaSegura123!',
    })
    @IsString()
    newPassword: string;

    @ApiProperty({
        description: 'Token de redefinição enviado para o e-mail do usuário',
        example: '3f4c1e28-9a3b-4b8e-86f1-7c8deabc1234',
    })
    @IsString()
    token: string;
}
