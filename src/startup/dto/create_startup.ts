import { IsArray, IsEnum, IsNotEmpty, IsObject, IsString } from 'class-validator';
import { maturity, ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStartupDto {
  @ApiProperty({
    description: 'Nome da startup. Deve ser único e representativo.',
    example: 'HealthTrack',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'CNPJ da startup, seguindo o formato padrão brasileiro.',
    example: '12.345.678/0001-90',
  })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @ApiProperty({
    description: 'Segmento principal de atuação da startup.',
    enum: segment,
    example: 'HEALTHCARE',
  })
  @IsEnum(segment)
  industry_segment: segment;

  @ApiProperty({
    description: 'Lista dos principais problemas resolvidos pela startup.',
    enum: ProblemSolved,
    isArray: true,
    example: ['HEALTHCARE', 'EDUCATION'],
  })
  @IsArray()
  @IsEnum(ProblemSolved, { each: true })
  problems_solved: ProblemSolved[];

  @ApiProperty({
    description: 'Lista de tecnologias utilizadas pela startup.',
    enum: TechnologyUsed,
    isArray: true,
    example: ['AI', 'IOT', 'BLOCKCHAIN'],
  })
  @IsArray()
  @IsEnum(TechnologyUsed, { each: true })
  technologies_used: TechnologyUsed[];

  @ApiProperty({
    description: 'Estágio de maturidade da startup, de acordo com o modelo de crescimento.',
    enum: maturity,
    example: 'SCALE_UP',
  })
  @IsEnum(maturity)
  maturity_stage: maturity;

  @ApiProperty({
    description: 'Localização da startup (cidade e estado).',
    example: 'São Paulo, SP',
  })
  @IsString()
  location: string;

  @ApiProperty({
    description: 'Lista com o nome completo dos fundadores da startup.',
    example: ['Maria Silva', 'João Pereira', 'Lucas Andrade'],
  })
  @IsArray()
  founders: string[];

  @ApiProperty({
    description: 'Descrição resumida do propósito e proposta de valor da startup.',
    example: 'Plataforma de IA para monitoramento de saúde em tempo real com wearables.',
  })
  @IsString()
  pitch: string;

  @ApiProperty({
    description: 'Links úteis relacionados à startup, como site, redes sociais e portfólio.',
    example: {
      website: 'https://healthtrack.com',
      linkedin: 'https://linkedin.com/company/healthtrack',
      instagram: 'https://instagram.com/healthtrack',
    },
  })
  @IsObject()
  useful_links: Record<string, string>;

  // ==========================
  // 🌟 Exemplos adicionais
  // ==========================
  static readonly examples = {
    exemplo1: {
      summary: 'Startup de saúde',
      value: {
        name: 'HealthTrack',
        cnpj: '12.345.678/0001-90',
        industry_segment: 'HEALTHCARE',
        problems_solved: ['HEALTHCARE'],
        technologies_used: ['AI', 'IOT'],
        maturity_stage: 'EARLY_STAGE',
        location: 'São Paulo, SP',
        founders: ['Maria Silva', 'João Pereira'],
        pitch: 'Plataforma de IA para monitoramento de pacientes em tempo real.',
        useful_links: { website: 'https://healthtrack.com' },
      },
    },
    exemplo2: {
      summary: 'Startup de educação',
      value: {
        name: 'EduTech Vision',
        cnpj: '98.765.432/0001-11',
        industry_segment: 'EDUCATION',
        problems_solved: ['EDUCATION'],
        technologies_used: ['VR', 'CLOUD'],
        maturity_stage: 'GROWTH',
        location: 'Belo Horizonte, MG',
        founders: ['Lucas Almeida', 'Fernanda Costa'],
        pitch: 'Aprendizado imersivo com realidade aumentada e gamificação.',
        useful_links: { website: 'https://edutechvision.com' },
      },
    },
    exemplo3: {
      summary: 'Startup de sustentabilidade',
      value: {
        name: 'GreenPulse',
        cnpj: '23.456.789/0001-22',
        industry_segment: 'SUSTAINABILITY',
        problems_solved: ['CLIMATE_CHANGE'],
        technologies_used: ['AI', 'DATA_ANALYTICS'],
        maturity_stage: 'SEED',
        location: 'Curitiba, PR',
        founders: ['Carla Santos', 'Roberto Lima'],
        pitch: 'Soluções de IA para monitoramento ambiental e redução de carbono.',
        useful_links: { website: 'https://greenpulse.eco' },
      },
    },
    exemplo4: {
      summary: 'Startup de fintech',
      value: {
        name: 'PaySmart',
        cnpj: '54.321.987/0001-33',
        industry_segment: 'FINTECH',
        problems_solved: ['FINANCIAL_ACCESS'],
        technologies_used: ['BLOCKCHAIN', 'CLOUD'],
        maturity_stage: 'SCALE_UP',
        location: 'Rio de Janeiro, RJ',
        founders: ['Tiago Lopes', 'Ana Beatriz Rocha'],
        pitch: 'Pagamentos instantâneos com blockchain para pequenos negócios.',
        useful_links: { website: 'https://paysmart.com.br' },
      },
    },
    exemplo5: {
      summary: 'Startup de mobilidade urbana',
      value: {
        name: 'UrbanMove',
        cnpj: '87.654.321/0001-44',
        industry_segment: 'MOBILITY',
        problems_solved: ['TRAFFIC'],
        technologies_used: ['IOT', 'AI'],
        maturity_stage: 'GROWTH',
        location: 'Porto Alegre, RS',
        founders: ['Eduardo Carvalho', 'Mariana Figueiredo'],
        pitch: 'Plataforma para otimizar rotas de transporte urbano com IoT.',
        useful_links: { website: 'https://urbanmove.io' },
      },
    },
    exemplo6: {
      summary: 'Startup de agronegócio',
      value: {
        name: 'AgroSense',
        cnpj: '33.221.444/0001-55',
        industry_segment: 'AGRICULTURE',
        problems_solved: ['FOOD_PRODUCTION'],
        technologies_used: ['DRONES', 'AI', 'CLOUD'],
        maturity_stage: 'EARLY_STAGE',
        location: 'Goiânia, GO',
        founders: ['Rafael Torres', 'Camila Pires'],
        pitch: 'Monitoramento inteligente de plantações com drones e IA.',
        useful_links: { website: 'https://agrosense.tech' },
      },
    },
  };
}
