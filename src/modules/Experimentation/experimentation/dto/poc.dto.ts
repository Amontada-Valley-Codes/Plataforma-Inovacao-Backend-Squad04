import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { HypothesisStatus } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";

export class createPocDto {
    @ApiProperty({
        description: 'Objetivo da PoC',
        example: 'Validar a viabilidade da solução em ambiente controlado',
        maxLength: 300,
    })
    @IsString()
    // @IsNotEmpty()
    @MaxLength(300)
    objective: string;

    @ApiProperty({
        description: 'Escopo da PoC',
        example: 'A PoC irá testar a solução com um grupo restrito de usuários...',
        maxLength: 1500,
    })
    @IsString()
    // @IsNotEmpty()
    @MaxLength(1500)
    scope: string;
}

export class UpdatePocDto extends PartialType(createPocDto) { }

export class createPocHypothesesDto {
    @ApiProperty({
        description: 'Descrição da hipótese a ser validada',
        example: 'Usuários irão aderir à solução com facilidade',
        maxLength: 1000,
    })
    @IsString()
    // @IsNotEmpty()
    @MaxLength(1000)
    description: string;

    @ApiProperty({
        description: 'Status da hipótese',
        enum: HypothesisStatus,
        default: HypothesisStatus.PENDING,
    })
    @IsEnum(HypothesisStatus)
    status?: HypothesisStatus;
}

export class UpdatePocHypothesesDto extends PartialType(createPocHypothesesDto) { }

export class createPocIndicatorDto {
    @ApiPropertyOptional({
        description: 'ID do KPI reutilizado (quando aplicável)',
        example: 'a1b2c3d4-e567-8901-2345-6789abcdef01',
    })
    @IsUUID()
    @IsOptional()
    kpiId?: string;

    @ApiPropertyOptional({
        description: 'Nome do indicador quando não reutilizar KPI',
        example: 'Taxa de adesão',
    })
    @IsString()
      @IsOptional()
    name?: string;

    @ApiPropertyOptional({
        description: 'Meta do indicador',
        example: '80%',
    })
    @IsString()
    @IsOptional()
    target?: string;

    @ApiPropertyOptional({
        description: 'Métrica utilizada para avaliação',
        example: 'Percentual de usuários ativos',
    })
    @IsOptional()
    @IsString()
    metric?: string;
}

export class UpdatePocIndicatorDto extends PartialType(createPocIndicatorDto) { }