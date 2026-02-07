import { IsOptional, IsEnum, IsInt, Min, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ChallengeStatus, CompanySector } from '@prisma/client';

export class paginatedChallengesDto {
  @ApiProperty({ description: 'Número da página', example: 1, default: 1 })
  @Type(() => Number) 
  @IsInt() 
  @Min(1)
  page: number = 1;

  @ApiProperty({ description: 'Quantidade de itens por página', example: 10, default: 10 })
  @Type(() => Number) 
  @IsInt()
  @Min(1)
  limit: number = 10;

  @ApiPropertyOptional({ enum: ChallengeStatus, description: 'Filtrar por status do desafio' })
  @IsOptional()
  @IsEnum(ChallengeStatus)
  status?: ChallengeStatus;

  @ApiPropertyOptional({ enum: CompanySector, description: 'Filtrar por setor/área' })
  @IsOptional()
  @IsEnum(CompanySector)
  sector?: CompanySector;

  @ApiPropertyOptional({ description: 'Busca por termo no título ou nome do proponente' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    example: 'createdAt',
    enum: ['createdAt', 'name', 'proponentName', 'proponentArea', 'status'],
    description: `Define a ordem dos dados:
- **createdAt**: Data de Submissão
- **name**: Título da Ideia
- **proponentName**: Nome do Colaborador/Gestor
- **proponentArea**: Área/Setor (ex: Tecnologia, RH)
- **status**: Status do fluxo (ex: Escala, Materialização)`
  })
  @IsOptional()
  @IsIn(['createdAt', 'name', 'proponentName', 'proponentArea', 'status'])
  orderBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: `Direção da ordenação:
- **asc**: Ordem crescente (A-Z, datas mais antigas primeiro)
- **desc**: Ordem decrescente (Z-A, datas mais recentes primeiro)`,
    enum: ['asc', 'desc'],
    default: 'desc'
  })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  orderDirection?: 'asc' | 'desc' = 'desc';
}