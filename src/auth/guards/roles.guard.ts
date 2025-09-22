import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { typeUser } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';


@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<typeUser[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

 
    const { user } = context.switchToHttp().getRequest();

    return requiredRoles.includes(user.type_user);
  }
}
