import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateMvpCanvasDto } from './create-mvp_canva.dto';

export class UpdateMvpCanvaDto extends PartialType(CreateMvpCanvasDto) {
  @ApiPropertyOptional({
    description: 'Atualiza parcialmente os dados do MVP Canvas',
    example: {
      targetAudience: 'Empresas de médio porte',
      valueProposal: 'Automação de processos internos',
      features: 'Dashboard, relatórios e alertas',
      resources: {
        team: '3 devs',
        budget: 'R$ 50.000',
      },
    },
  })
  _swaggerExample?: any;
}
