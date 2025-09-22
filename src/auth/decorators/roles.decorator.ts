import { SetMetadata } from '@nestjs/common';
import { typeUser } from '@prisma/client';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: typeUser[]) => SetMetadata(ROLES_KEY, roles);
