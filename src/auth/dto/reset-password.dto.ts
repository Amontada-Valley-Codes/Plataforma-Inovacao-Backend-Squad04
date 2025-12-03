import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class ResetPasswordDto {
    @ApiProperty({
        description: 'E-mail do usuário que está redefinindo a senha',
        example: 'usuario@example.com',
    })
    @IsEmail({}, { message: 'E-mail inválido' })
    email: string;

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
