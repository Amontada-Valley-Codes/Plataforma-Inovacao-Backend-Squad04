import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, IsUUID } from 'class-validator'

export class UpdateChallengeStrategicObjectiveDto {
  @ApiProperty({
     description: 'IDs dos objetivos estratégicos associados ao desafio',
     type: [String],
     example: ['uuid-1', 'uuid-2'],
   })
   @IsArray()
   @IsString({ each: true })
   strategicObjectiveIds: string[];
}
