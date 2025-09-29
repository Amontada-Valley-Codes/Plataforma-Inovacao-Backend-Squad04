import { SetMetadata } from '@nestjs/common';
import { UserType } from '@prisma/client'; // usa seu enum do Prisma

// Decorator para definir roles na rota
export const Roles = (...roles: UserType[]) => SetMetadata('roles', roles);