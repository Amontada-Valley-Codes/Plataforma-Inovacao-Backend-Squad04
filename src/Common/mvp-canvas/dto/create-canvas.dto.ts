import {
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { KpiDto } from './kpi.dto';

export class CreateMvpCanvasDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  publicoAlvo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  propostaValor: string;

  @IsArray()
  @ArrayMinSize(1)
  @MaxLength(1000, { each: false })
  funcionalidades: string[];

  @IsArray()
  @ArrayMinSize(1)
  recursos: {
    tipo: string;
    descricao: string;
  }[];

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => KpiDto)
  kpis: KpiDto[];
}
