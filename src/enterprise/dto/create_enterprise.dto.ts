import { IsString, IsNotEmpty, IsOptional } from "class-validator";
import { CompanySector, request_status } from "@prisma/client";
import { ApiProperty } from "@nestjs/swagger";

export class CreateEnterpriseDto {

  @ApiProperty({
    example: "Tech Solutions LTDA",
    description: "Nome da empresa",
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: "12345678000195",
    description: "CNPJ da empresa (somente números)",
  })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @ApiProperty({
    example: "ACCOUNTING",
    enum: CompanySector,
    description: "Setor da empresa",
  })
  @IsNotEmpty()
  sector: CompanySector;

  @ApiProperty({
    example: "Empresa especializada em soluções digitais",
    description: "Descrição da empresa",
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: "Av. Paulista, 1000 - São Paulo/SP",
    description: "Endereço da empresa",
  })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    example: "empresaX@gmail.com",
    description: "email da empresa",
  })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: "gestorX@gmail.com",
    description: "email do gestor",
  })
  @IsString()
  @IsNotEmpty()
  gestorEmail: string

  @IsOptional()
  status?: request_status;
}
