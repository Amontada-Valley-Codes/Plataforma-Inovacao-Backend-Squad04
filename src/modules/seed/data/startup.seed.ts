import {
  segment,
  maturity,
  ProblemSolved,
  TechnologyUsed,
  request_status,
} from '@prisma/client';

export const STARTUP_SEED = {
  name: 'Startup IO',
  cnpj: '98.765.432/0001-10',
  email: 'startup@io.com',
  industry_segment: segment.TECHNOLOGY,
  problems_solved: [ProblemSolved.BUSINESS],
  technologies_used: [TechnologyUsed.CLOUD, TechnologyUsed.AI],
  maturity_stage: maturity.IDEATION,
  location: 'São Paulo - SP',
  founders: ['Founder 1', 'Founder 2'],
  pitch: 'Plataforma inovadora para desafios corporativos',
  useful_links: {
    site: 'https://startup.io',
  },
  liderEmail: 'startup@io.com',
  liderPhone: '11988887777',
  status: request_status.ACCEPTED,
  description: 'Startup criada via seed',
};
