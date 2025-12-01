import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
    @ApiProperty({
        description: 'E-mail do usuário que está redefinindo a senha',
        example: 'usuario@example.com',
    })
    email: string;

    @ApiProperty({
        description: 'Nova senha que será definida para o usuário',
        example: 'NovaSenhaSegura123!',
    })
    newPassword: string;

    @ApiProperty({
        description: 'Token de redefinição enviado para o e-mail do usuário',
        example: '3f4c1e28-9a3b-4b8e-86f1-7c8deabc1234',
    })
    token: string;
}
