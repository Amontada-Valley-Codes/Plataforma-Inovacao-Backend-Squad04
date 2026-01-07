import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { typeUser } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<typeUser[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    // Verifica se o usuário tem um dos papéis necessários
    const hasRole = requiredRoles.includes(user?.type_user);
    if (!hasRole) {
      throw new ForbiddenException('Acesso negado: você não tem permissão para realizar esta ação.');
    }
    return true;
  }
}