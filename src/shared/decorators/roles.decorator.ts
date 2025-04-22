import { SetMetadata } from '@nestjs/common';
import { RolesType } from '../enums/roles.enum';
import { ROLES_KEY } from '../constants/constants';

export const Roles = (...roles: RolesType[]) => SetMetadata(ROLES_KEY, roles);
