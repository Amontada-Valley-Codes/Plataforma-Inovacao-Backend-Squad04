import {
    IsArray,
    IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MinLength
} from 'class-validator'

import { ApiProperty } from '@nestjs/swagger'
import { CompanySector } from '@prisma/client';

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

    @ApiProperty({
        description: 'Setor da empresa do usuário',
        enum: CompanySector,
        example: CompanySector.OTHER,
    })
    @IsNotEmpty({ message: 'O Setor é Obrigatorio.' })
    @IsEnum(CompanySector)
    sector: CompanySector;

    @ApiProperty({ example: 'senha123', description: 'Senha com no mínimo 6 caracteres' })
    @IsString()
    @MinLength(6, { message: 'A senha deve ter ao menos 6 caracteres.' })
    password: string;

    @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9', description: 'token do usuario' })
    @IsString()
    token: string

    // Adicionado para evitar o erro de validação (mesmo que não seja usado diretamente)
    @ApiProperty({
        type: 'array',
        items: { type: 'string', format: 'binary' },
        required: false,
        description: 'Imagens (até 3)',
    })
    @IsOptional()
    @IsArray()
    images?: any[];
}