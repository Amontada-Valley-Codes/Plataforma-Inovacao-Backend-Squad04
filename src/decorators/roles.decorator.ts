import { SetMetadata } from '@nestjs/common';
import { typeUser } from '@prisma/client'; // usa seu enum do Prisma

// Decorator para definir roles na rota
export const Roles = (...roles: typeUser[]) => SetMetadata('roles', roles);