import { IsArray, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { maturity, ProblemSolved, segment, TechnologyUsed } from '@prisma/client';

export class CreateStartupDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @IsEnum(segment)
  industry_segment: segment;

  @IsArray()
  @IsEnum(ProblemSolved, { each: true })
  problems_solved: ProblemSolved[];

  @IsArray()
  @IsEnum(TechnologyUsed, { each: true })
  technologies_used: TechnologyUsed[];

  @IsEnum(maturity)
  maturity_stage: maturity;

  @IsString()
  location: string;

  @IsArray()
  founders: string[];

  @IsString()
  pitch: string;

  useful_links: any; // Json (pode ser objeto ou array)
}
