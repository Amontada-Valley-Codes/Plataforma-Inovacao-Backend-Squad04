import { ApiProperty } from "@nestjs/swagger";
import { IsEmail,IsEnum,IsUUID } from "class-validator";
import { typeUser } from "@prisma/client";

export class CreateConviteDto {
    @ApiProperty({ example: "avaliador@empresa.com" })
    @IsEmail()
    email: string;  

    @ApiProperty({ example: "uuid-da-empresa" })
    @IsUUID()
    empresaId: string;

    @ApiProperty({ enum: typeUser, example: typeUser.AVALIADOR })
    @IsEnum(typeUser)
    typeUser: typeUser;
}