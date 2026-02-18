import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, IsObject, IsArray, IsUUID, ArrayNotEmpty } from 'class-validator';

export class UpdateRolloutDto {

  @ApiPropertyOptional({
    description: 'Escopo detalhado da escala da solução (máx. 2000 caracteres)',
    example: 'Implementação em 3 fases: piloto, expansão regional e rollout nacional.',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  rolloutScope?: string;

  @ApiPropertyOptional({
    description: 'Lista de IDs dos usuários que serão vinculados como stakeholders',
    example: [
      'b3f7e8c2-3b91-4f2e-8c55-7e7b2b1a1111',
      'a1d9c3b2-9a77-4e4e-9f2a-6f4b8a222222'
    ],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  stakeholderIds?: string[];
}
