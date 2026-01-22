import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsOptional, IsString, maxLength, MaxLength, ValidateNested } from "class-validator";

export enum MakeOrBuyType {
    MAKE = 'MAKE',
    BUY = 'BUY',
}

class ProductOverviewDto {
    @ApiProperty({ example: 'Resumo do produto' })
    @IsString()
    @IsOptional()
    @MaxLength(500)
    summary?: string;

    @ApiProperty({ example: 'Público-alvo' })
    @IsString()
    @IsOptional()
    @MaxLength(300)
    targetAudience?: string;

    @ApiProperty({ example: 'Proposta de valor' })
    @IsString()
    @IsOptional()
    @MaxLength(500)
    valueProposition?: string;
}

class MakeorBuyDto {
    @ApiProperty({
        description: 'Decisão estratégica: desenvolver internamente ou adquirir no mercado',
        enum: MakeOrBuyType,
        example: MakeOrBuyType.MAKE,
    })
    @IsEnum(MakeOrBuyType)
    type: MakeOrBuyType;

    @ApiProperty({
        description: 'Justificativa da decisão Make or Buy',
        example: 'Optou-se pelo desenvolvimento interno devido à necessidade de customização',
        maxLength: 1000,
    })
    @IsString()
    @MaxLength(1000)
    justification: string;
}
export class ConceptionDocumentDto {
    @ApiPropertyOptional({
        type: ProductOverviewDto,
        description: 'Visão geral do produto',
    })
    @IsOptional()
    @ValidateNested()
    @Type(() => ProductOverviewDto)
    ProductOverview?: ProductOverviewDto;

    @ApiProperty({
        description: 'Alternativas de solução analisadas para o desafio',
        example: 'Desenvolvimento interno, contratação de SaaS ou parceria com startup',
        maxLength: 2000,
    })
    @IsString()
    @MaxLength(2000)
    SolutionAlternatives: string;

    @ApiProperty({
        description: 'Análise Make or Buy estruturada',
        type: MakeorBuyDto,
    })
    @ValidateNested()
    @Type(() => MakeorBuyDto)
    MakeorBuy: MakeorBuyDto;

    @ApiProperty({
        description: 'Riscos iniciais identificados na fase de concepção do produto',
        example: 'Dependência de integração com sistemas legados e adoção pelos usuários',
        maxLength: 1000,
    })
    @IsString()
    @MaxLength(1000)
    InitialRisks: string;

    @ApiProperty({
        description: 'Capacidade técnica da organização para executar a solução proposta',
        example: 'Equipe interna com experiência em Node.js, NestJS e Prisma',
        maxLength: 100,
    })
    @IsString()
    @MaxLength(100)
    TechnicalCapability: string;

    @ApiProperty({
        description: 'Capacidade financeira para sustentar o desenvolvimento e operação da solução',
        example: 'Orçamento aprovado para 12 meses de desenvolvimento e manutenção',
        maxLength: 100,
    })
    @IsString()
    @MaxLength(100)
    FinancialCapacity: string;
}

export class UpdateConceptionDto extends PartialType(ConceptionDocumentDto) { }