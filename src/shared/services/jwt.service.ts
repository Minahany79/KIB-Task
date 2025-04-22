import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  signAccessToken(payload: any): string {
    const secret = this.configService.get<string>('JWT_ACCESS_TOKEN_SECRET');
    const expiresIn = this.configService.get<string>(
      'JWT_ACCESS_TOKEN_EXPIRATION',
    );
    return this.jwtService.sign(payload, { secret, expiresIn });
  }

  signRefreshToken(payload: any): string {
    const secret = this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET');
    const expiresIn = this.configService.get<string>(
      'JWT_REFRESH_TOKEN_EXPIRATION',
    );
    return this.jwtService.sign(payload, { secret, expiresIn });
  }

  verifyAccessToken(token: string): any {
    const secret = this.configService.get<string>('JWT_ACCESS_TOKEN_SECRET');
    return this.jwtService.verify(token, { secret });
  }

  verifyRefreshToken(token: string): any {
    const secret = this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET');
    return this.jwtService.verify(token, { secret });
  }
}
