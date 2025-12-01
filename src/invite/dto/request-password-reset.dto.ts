import { ApiProperty } from '@nestjs/swagger';

export class RequestPasswordResetDto {
    @ApiProperty({
        description: 'E-mail do usuário que deseja redefinir a senha',
        example: 'usuario@example.com',
    })
    email: string;
}