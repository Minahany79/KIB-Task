import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesType } from '../enums/roles.enum';
import { ROLES_KEY } from '../constants/constants';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RolesType[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    const userData = context.switchToHttp().getRequest().userData;
    if (!requiredRoles?.includes(userData.roleId)) {
      throw new ForbiddenException({ message: 'FORBIDDEN' });
    }
    return true;
  }
}
