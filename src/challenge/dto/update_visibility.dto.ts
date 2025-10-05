import { ApiProperty } from "@nestjs/swagger";
import { ChallengeVisibility } from "@prisma/client";
import { IsEnum, IsNotEmpty } from "class-validator";

export class UpdateVisibilityDto {
  @ApiProperty({
    example: 'PRIVATE',
    enum: ChallengeVisibility,
    description: 'A visibilidade do desafio (PÚBLICO ou INTERNO).',
  })
  @IsEnum(ChallengeVisibility)
  @IsNotEmpty()
  visibility: ChallengeVisibility;
}