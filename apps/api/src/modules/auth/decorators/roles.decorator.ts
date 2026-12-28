import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../shared/enums/user-role.enum';

export const ROLES_KEY = 'roles';

/**
 * Limits a route to the given roles
 * Needs JwtAuthGuard and RolesGuard, in that order
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
