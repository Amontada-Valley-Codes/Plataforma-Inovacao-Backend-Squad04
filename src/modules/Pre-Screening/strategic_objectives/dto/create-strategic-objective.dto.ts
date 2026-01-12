import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateStrategicObjectiveDto {
  @ApiProperty({
    example: 'Inovação e Transformação Digital',
    description: 'Título do objetivo estratégico',
  })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'Promover iniciativas de inovação e uso de tecnologias digitais nos processos da empresa.',
    description: 'Descrição detalhada do objetivo estratégico',
  })
  @IsString()
  description: string;
}