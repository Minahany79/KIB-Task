import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from 'src/modules/users/users.service';
import { JwtTokenService } from 'src/shared/services/jwt.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtTokenService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['authorization']?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Authorization token is missing.');
    }
    const payload = await this.jwtService.verifyAccessToken(token);
    const user = await this.usersService.findOne(payload.sub);
    if (!user) return false;
    if (user.isBlocked) {
      throw new UnauthorizedException('Your account has been blocked.');
    }
    request.userData = user;
    return true;
  }
}
