import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateCommentIdeia {
    @ApiProperty({
        example: 'Criar uma praça central com área de lazer e wi-fi gratuito.',
        description: 'Um comentario para a ideia.',
    })
    @IsString()
    @IsNotEmpty()
    comment: string
}