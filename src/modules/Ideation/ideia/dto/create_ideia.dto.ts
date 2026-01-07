import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateIdeiaDto {
    @ApiProperty({
        example: 'Criar uma praça central com área de lazer e wi-fi gratuito.',
        description: 'Uma ideia para o desafio.',
    })
    @IsString()
    @IsNotEmpty()
    ideia: string
}