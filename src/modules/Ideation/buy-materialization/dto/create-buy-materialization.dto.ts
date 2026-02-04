import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BuyStatus } from '@prisma/client';
import { SelectionCriteriaDto } from './selection-criteria.dto';

export class CreateBuyMaterializationDto {
  @ApiProperty({
    description: 'Problema descrito no formato HMW',
    example: 'Como podemos reduzir o tempo de atendimento ao cliente?',
  })
  @IsString()
  @IsNotEmpty()
  hmwProblem: string;

  @ApiProperty({
    description: 'Critérios de seleção do edital',
    type: [SelectionCriteriaDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectionCriteriaDto)
  selectionCriteria: SelectionCriteriaDto[];

  @ApiProperty({
    description: 'Regras do desafio',
    example: 'Empresas devem possuir CNPJ ativo e atuar no Brasil.',
  })
  @IsString()
  @IsNotEmpty()
  challengeRules: string;

  @ApiProperty({
    description: 'URL do arquivo do edital (PDF)',
    example: 'https://storage.meusistema.com/editais/edital.pdf',
  })
  @IsUrl()
  editalFileUrl: string;

  @ApiProperty({
    enum: BuyStatus,
    default: BuyStatus.DRAFT,
    required: false,
  })
  @IsEnum(BuyStatus)
  @IsOptional()
  status?: BuyStatus;
}
