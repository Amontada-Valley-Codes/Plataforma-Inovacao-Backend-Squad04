import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ValuePropositionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  valueProposition: string;
}
