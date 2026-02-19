import { CompanySector, typeUser } from '@prisma/client';

export const DEFAULT_PASSWORD = 'senha123';

export const USERS_SEED = [
  {
    name: 'Gestor',
    email: 'gestorX@gmail.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.MANAGER,
    phone: '5511991111111',
  },
  // {
  //   name: 'Organizador',
  //   email: 'organizador@io.com',
  //   sector: CompanySector.TECHNOLOGY,
  //   type_user: typeUser.ORGANIZER,
  //   phone: '5511991111111',
  // },
  {
    name: 'Colaborador',
    email: 'colaborador@io.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.COLLABORATOR,
    phone: '5511991111111',
  },
  {
    name: 'Observador',
    email: 'observador@io.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.OBSERVER,
    phone: '5511991111111',
  },
  {
    name: 'Time de Inovação',
    email: 'innovation@io.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.INNOVATION_TEAM,
    phone: '5511991111111',
  },
  {
    name: 'Escritório de Trasnformação',
    email: 'transformation@io.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.TRANSFORMATION_OFFICE,
    phone: '5511991111111',
  },
  {
    name: 'Comitê de Direção',
    email: 'direcao@io.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.STEERING_COMMITTEE,
    phone: '5511991111111',
  },
  {
    name: 'Startup',
    email: 'startup@io.com',
    sector: CompanySector.TECHNOLOGY,
    type_user: typeUser.STARTUP,
    phone: '5511991111111',
  },
];
