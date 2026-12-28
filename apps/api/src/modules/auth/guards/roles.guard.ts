import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../shared/enums/user-role.enum';
import { User } from '../../user/entities/user.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Guard for routes marked with @Roles()
 * Runs after JwtAuthGuard, which loads the user from the database, so a role
 * change applies at once and not when the token expires
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!roles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest<{ user?: User }>();

    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException('You do not have permission to do this');
    }

    return true;
  }
}
