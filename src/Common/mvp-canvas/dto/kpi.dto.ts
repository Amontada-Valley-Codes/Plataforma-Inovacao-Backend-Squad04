import { IsString, IsOptional } from 'class-validator';

export class KpiDto {
  @IsString()
  nome: string;

  @IsString()
  metrica: string;

  @IsString()
  @IsOptional()
  meta?: string;
}
