import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class RequestPasswordResetDto {
    @ApiProperty({
        description: 'E-mail do usuário que deseja redefinir a senha',
        example: 'usuario@example.com',
    })
    @IsEmail()
    email: string;
}