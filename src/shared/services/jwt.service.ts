import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  signAccessToken(payload: any): string {
    try {
      const secret = this.configService.get<string>('JWT_ACCESS_TOKEN_SECRET');
      const expiresIn = this.configService.get<string>(
        'JWT_ACCESS_TOKEN_EXPIRATION',
      );
      return this.jwtService.sign(payload, { secret, expiresIn });
    } catch (error) {
      throw new UnauthorizedException(
        `Failed to sign access token: ${error.message}`,
      );
    }
  }

  signRefreshToken(payload: any): string {
    try {
      const secret = this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET');
      const expiresIn = this.configService.get<string>(
        'JWT_REFRESH_TOKEN_EXPIRATION',
      );
      return this.jwtService.sign(payload, { secret, expiresIn });
    } catch (error) {
      throw new UnauthorizedException(
        `Failed to sign refresh token: ${error.message}`,
      );
    }
  }

  verifyAccessToken(token: string): any {
    try {
      const secret = this.configService.get<string>('JWT_ACCESS_TOKEN_SECRET');
      return this.jwtService.verify(token, { secret });
    } catch (error) {
      throw new UnauthorizedException(`Invalid access token: ${error.message}`);
    }
  }

  verifyRefreshToken(token: string): any {
    try {
      const secret = this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET');
      return this.jwtService.verify(token, { secret });
    } catch (error) {
      throw new UnauthorizedException(
        `Invalid refresh token: ${error.message}`,
      );
    }
  }
}
