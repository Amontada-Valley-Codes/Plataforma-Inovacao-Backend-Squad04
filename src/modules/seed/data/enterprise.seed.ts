import { CompanySector, request_status } from '@prisma/client';

export const ENTERPRISE_SEED = {
  name: 'Empresa Demo',
  companyCode: 'EMDE',
  cnpj: '12.345.678/0001-90',
  sector: CompanySector.TECHNOLOGY,
  description: 'Empresa padrão criada via seed',
  address: 'Av. Inovação, 123',
  email: 'contato@empresademo.com',
  gestorEmail: 'gestor@empresademo.com',
  numeroGestor: '11999999999',
  status: request_status.ACCEPTED,
};
