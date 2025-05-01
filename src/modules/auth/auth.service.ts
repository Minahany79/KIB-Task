import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtTokenService } from 'src/shared/services/jwt.service';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { RolesType } from 'src/shared/enums/roles.enum';
import { UsersService } from '../users/users.service';
import { OtpVerificationService } from 'src/shared/services/otp-verification.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly otpVerificationService: OtpVerificationService,
  ) {}

  async login(
    loginDto: LoginDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { email, password } = loginDto;
    const user = await this.usersService.findOneByVerifiedEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtTokenService.signAccessToken(payload);
    const refreshToken = this.jwtTokenService.signRefreshToken(payload);

    return { accessToken, refreshToken };
  }

  async refreshToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { refreshToken } = refreshTokenDto;
    const payload = this.jwtTokenService.verifyRefreshToken(refreshToken);
    const user = await this.usersService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const newPayload = { sub: user.id, email: user.email };
    const accessToken = this.jwtTokenService.signAccessToken(newPayload);
    const newRefreshToken = this.jwtTokenService.signRefreshToken(newPayload);

    return { accessToken, refreshToken: newRefreshToken };
  }

  async register(createUserDto: CreateUserDto): Promise<{ message: string }> {
    const { email, password } = createUserDto;
    const existingUser = await this.usersService.findOneByVerifiedEmail(email);
    if (existingUser) {
      throw new UnauthorizedException('Email is already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await this.usersService.upsert({
      ...createUserDto,
      password: hashedPassword,
      role: { id: RolesType.USER },
    });

    await this.otpVerificationService.sendOtp(createUserDto.email);
    return {
      message: 'User registered successfully, please verify your email.',
    };
  }

  async createAdmin(
    createAdminDto: CreateAdminDto,
  ): Promise<{ message: string }> {
    const { email, password } = createAdminDto;
    const existingUser = await this.usersService.findOneByVerifiedEmail(email);
    if (existingUser) {
      throw new UnauthorizedException('Email is already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await this.usersService.create({
      ...createAdminDto,
      password: hashedPassword,
      isAccountVerified: true,
      role: { id: RolesType.ADMIN },
    });

    return {
      message: 'Admin user created successfully',
    };
  }
}
