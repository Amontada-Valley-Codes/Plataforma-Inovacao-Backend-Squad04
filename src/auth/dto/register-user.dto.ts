import {
    IsEmail, IsNotEmpty, IsString, Matches, MinLength
} from 'class-validator'

import { ApiProperty } from '@nestjs/swagger'

export class RegisterUserDto {

    @ApiProperty({
        example: 'Flavia aEduarda',
        description: 'Nome completo do usuário'
    })
    @IsString()
    @IsNotEmpty({ message: 'O nome é obrigatório.' })
    name: string;

    @ApiProperty({
        example: 'flavia@email.com',
        description: 'Email válido do usuário'
    })
    @IsEmail({}, { message: 'Informe um e-mail válido.' })
    @IsNotEmpty({ message: 'O e-mail é obrigatório.' })
    email: string;

    @ApiProperty({ example: '11999999999', description: 'Telefone do usuário (apenas números, ex: 11999999999)' })
    @IsString()
    @IsNotEmpty({ message: 'O telefone é obrigatório.' })
    @Matches(
        /^(\+?\d{1,3}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{7,}$/,
        {
            message: 'O telefone deve conter apenas números, espaços, parênteses ou hífens. Ex: +55 11 91234-5678',
        },
    )
    phone: string;

    @ApiProperty({ example: 'senha123', description: 'Senha com no mínimo 6 caracteres' })
    @IsString()
    @MinLength(6, { message: 'A senha deve ter ao menos 6 caracteres.' })
    password: string;

    @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1ZGU2MzA2NS1lYTkxLTQ5NDYtYjMzYy1kOTk4ODAyNTgzY2MiLCJ0eXBlX3VzZXIiOiJNQU5BR0VSIiwiZW1haWwiOiJhdmFsaWFkb3JAZW1wcmVzYS5jb20iLCJlbnRlcnByaXNlSWQiOiIwZTZhNjU4OS1iZDIyLTRmM2YtOTU0MS0xMzQxMjQ5MWU1Y2IiLCJpYXQiOjE3NTkxOTQ1NjksImV4cCI6MTc1OTE5ODE2OX0.jXZSk19NZve0UvcR4dUBay2BBTqgyyGHboh1Bhwa-fc', description: 'token do usuario' })
    @IsString()
    token: string
}