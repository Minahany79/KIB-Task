import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../modules/users/entities/user.entity';

type UserKeys = keyof User;

export const GetUser = createParamDecorator(
  (data: UserKeys | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (data) {
      return request.userData[data];
    }
    return request.userData;
  },
);
