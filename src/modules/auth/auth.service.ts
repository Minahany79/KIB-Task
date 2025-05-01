import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtTokenService } from 'src/shared/services/jwt.service';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { RolesType } from 'src/shared/enums/roles.enum';
import { OtpType } from 'src/shared/enums/otp.enum';
import { UsersService } from '../users/users.service';
import { OtpVerificationService } from 'src/shared/services/otp-verification.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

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

    await this.otpVerificationService.sendOtp(
      createUserDto.email,
      OtpType.VERIFY_ACCOUNT,
    );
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

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.usersService.findOneByVerifiedEmail(
      forgotPasswordDto.email,
    );
    if (!user) {
      throw new NotFoundException(
        'If this email exists, you will receive a password reset code',
      );
    }

    await this.otpVerificationService.sendOtp(
      user.email,
      OtpType.RESET_PASSWORD,
    );

    return {
      message: 'If this email exists, you will receive a password reset code',
    };
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    const { email, otp, newPassword } = resetPasswordDto;

    // Verify OTP
    await this.otpVerificationService.verifyOtp(email, otp);

    // Get user and update password
    const user = await this.usersService.findOneByVerifiedEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid email');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePassword(user.id, hashedPassword);

    return {
      message: 'Password has been reset successfully',
    };
  }
}
