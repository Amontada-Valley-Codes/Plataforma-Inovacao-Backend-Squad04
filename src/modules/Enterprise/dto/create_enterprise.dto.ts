import { IsString, IsNotEmpty, IsOptional, IsEmail, Matches } from "class-validator";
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
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: "gestorX@gmail.com",
    description: "email do gestor",
  })
  @IsString()
  @IsNotEmpty()
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  gestorEmail: string

  @IsOptional()
  status?: request_status;

  @ApiProperty({ example: '11999999999', description: 'Telefone do gestor (apenas números, ex: 11999999999)' })
  @IsString()
  @IsNotEmpty({ message: 'O telefone é obrigatório.' })
  @Matches(
    /^(\+?\d{1,3}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{7,}$/,
    {
      message: 'O telefone deve conter apenas números, espaços, parênteses ou hífens. Ex: +55 11 91234-5678',
    },
  )
  numeroGestor: string;
}
