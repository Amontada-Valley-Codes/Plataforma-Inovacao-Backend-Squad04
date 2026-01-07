import { ApiProperty } from '@nestjs/swagger';
import { TipoApi } from '@prisma/client';
import { IsString, IsInt, IsDateString, IsEnum } from 'class-validator';

export class CreateTriagemDto {

  @ApiProperty({
    description: 'Descrição detalhada do problema que o projeto busca resolver, incluindo contexto e impacto atual.',
    example: 'Baixa eficiência no processamento de dados de clientes em tempo real.',
  })
  @IsString()
  problema: string;

  @ApiProperty({
    description: 'Solução proposta para o problema identificado, destacando a abordagem técnica e os diferenciais.',
    example: 'Desenvolvimento de uma plataforma em nuvem com processamento distribuído e escalabilidade automática.',
  })
  @IsString()
  solucao: string;

  @ApiProperty({
    description: 'Principais benefícios esperados com a implementação do projeto.',
    example: 'Redução de custos operacionais e aumento de 40% na eficiência do processamento de dados.',
  })
  @IsString()
  beneficios: string;

  @ApiProperty({
    description: 'Nome da API envolvida ou utilizada no contexto do projeto.',
    example: 'OpenWeather API',
  })
  @IsString()
  api: string;

  @ApiProperty({
    description: 'Tipo de API associada ao projeto, podendo ser interna, externa, pública ou privada.',
    enum: TipoApi,
    example: 'API_EXTERNA',
  })
  @IsEnum(TipoApi)
  tipoApi: TipoApi;

  @ApiProperty({
    description: 'Tecnologias, linguagens e frameworks utilizados no desenvolvimento da solução.',
    example: 'Node.js, NestJS, React, PostgreSQL',
  })
  @IsString()
  stackes: string;

  @ApiProperty({
    description: 'Número estimado de sprints para entrega do projeto completo.',
    example: '5',
  })
  @IsString()
  numeroDeSprints: string;

  @ApiProperty({
    description: 'Valor estimado do investimento total necessário para o desenvolvimento do projeto.',
    example: 'R$ 120.000,00',
  })
  @IsString()
  investimento: string;

  @ApiProperty({
    description: 'Custo operacional ou de manutenção previsto para o projeto.',
    example: 'R$ 5.000,00/mês',
  })
  @IsString()
  custo: string;

  @ApiProperty({
    description: 'Benefícios financeiros mensais esperados após a implementação da solução.',
    example: 'R$ 20.000,00/mês',
  })
  @IsString()
  beneficiosMensal: string;

  @ApiProperty({
    description: 'Pilar estratégico ao qual o projeto se alinha dentro da organização.',
    example: 'Inovação Tecnológica',
  })
  @IsString()
  pilarEstrategico: string;

  @ApiProperty({
    description: 'Principal risco identificado durante o planejamento do projeto.',
    example: 'Dependência de integração com serviços de terceiros.',
  })
  @IsString()
  principalRisco: string;

  @ApiProperty({
    description: 'Medidas de mitigação planejadas para reduzir o impacto do risco identificado.',
    example: 'Criação de APIs internas como alternativa e testes automatizados de integração.',
  })
  @IsString()
  mitigacao: string;

  @ApiProperty({
    description: 'Nome do responsável técnico ou gestor pelo acompanhamento e execução do projeto.',
    example: 'João Silva',
  })
  @IsString()
  responsavel: string;

  @ApiProperty({
    description: 'Data limite prevista para a entrega final do projeto.',
    example: '2025-10-20',
  })
  @IsDateString()
  prazo: string;

}
