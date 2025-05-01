import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import { Redis } from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { HelperService } from './helper.service';
import { EmailService } from './email.service';
import { OtpRedisData } from '../interfaces/otp';
import { RedisKeyPrefix } from '../enums/redis.enum';
import { OtpType } from '../enums/otp.enum';

@Injectable()
export class OtpVerificationService {
  private readonly BLOCK_DURATION: number;
  private readonly MAX_ATTEMPTS: number;
  private readonly OTP_VALIDITY: number;

  constructor(
    @InjectRedis() private readonly redisService: Redis,
    private readonly helperService: HelperService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {
    this.BLOCK_DURATION = this.configService.get<number>('OTP_BLOCK_DURATION');
    this.MAX_ATTEMPTS = this.configService.get<number>('OTP_MAX_ATTEMPTS');
    this.OTP_VALIDITY = this.configService.get<number>('OTP_VALIDITY');
  }

  async sendOtp(email: string, type: OtpType): Promise<void> {
    const redisKey = this.getRedisKey(email);

    // Fetch or initialize Redis data
    let redisData = await this.fetchOrInitializeRedisData(redisKey);

    // Handle blocked user
    await this.handleBlockedUser(redisKey, redisData);

    // Increment attempts
    redisData.attempts++;

    // Block user if attempts exceed the threshold
    if (redisData.attempts > this.MAX_ATTEMPTS) {
      await this.blockUser(redisKey, redisData);
    }

    // Generate and save OTP
    const otp = this.helperService.generateRandomNumber(6);
    redisData = this.addOtpData(redisData, otp);

    // Save the updated Redis data
    await this.saveRedisData(redisKey, redisData, this.OTP_VALIDITY);

    // Send appropriate email based on type
    switch (type) {
      case OtpType.RESET_PASSWORD:
        await this.emailService.sendPasswordResetEmail(email, otp);
        break;
      case OtpType.VERIFY_ACCOUNT:
        await this.emailService.sendVerificationEmail(email, otp);
        break;
    }
  }

  async verifyOtp(email: string, userProvidedOtp: string): Promise<void> {
    const redisKey = this.getRedisKey(email);

    // Fetch existing Redis data
    const redisData = await this.fetchOrInitializeRedisData(redisKey);

    // Handle blocked user
    await this.handleBlockedUser(redisKey, redisData);

    // Check OTP expiry first
    if (!this.isOtpValidExpiry(redisData)) {
      await this.redisService.del(redisKey);
      throw new BadRequestException(
        'OTP has expired. Please request a new one.',
      );
    }

    // Check OTP validity
    if (!this.isOtpValid(redisData, userProvidedOtp)) {
      redisData.attempts++;

      if (redisData.attempts > this.MAX_ATTEMPTS) {
        await this.blockUser(redisKey, redisData);
      } else {
        await this.saveRedisData(redisKey, redisData, this.BLOCK_DURATION);
      }

      const remainingAttempts = this.MAX_ATTEMPTS - redisData.attempts;
      throw new BadRequestException(
        `Invalid OTP. You have ${remainingAttempts} attempts remaining.`,
      );
    }

    // OTP is valid, reset the data
    await this.redisService.del(redisKey);
  }

  private getRedisKey(email: string): string {
    return `${RedisKeyPrefix.OTP}:${RedisKeyPrefix.USER}:${email}`;
  }

  private async fetchOrInitializeRedisData(
    redisKey: string,
  ): Promise<OtpRedisData> {
    const data = await this.redisService.get(redisKey);
    return data
      ? JSON.parse(data)
      : {
          attempts: 0,
          isBlocked: false,
        };
  }

  private async handleBlockedUser(
    redisKey: string,
    redisData: OtpRedisData,
  ): Promise<void> {
    if (redisData.isBlocked && redisData.blockedUntil) {
      if (Date.now() < redisData.blockedUntil) {
        const remainingBlockTime = Math.ceil(
          (redisData.blockedUntil - Date.now()) / 1000 / 60,
        );
        throw new BadRequestException(
          `Too many failed attempts. Please try again after ${remainingBlockTime} minutes.`,
        );
      }
      // Unblock the user if the block time has expired
      redisData.isBlocked = false;
      redisData.attempts = 0;
      await this.saveRedisData(redisKey, redisData, this.BLOCK_DURATION);
    }
  }

  private async blockUser(
    redisKey: string,
    redisData: OtpRedisData,
  ): Promise<void> {
    redisData.isBlocked = true;
    redisData.blockedUntil = Date.now() + this.BLOCK_DURATION * 1000;
    const remainingBlockTime = Math.ceil(this.BLOCK_DURATION / 60);

    await this.saveRedisData(redisKey, redisData, this.BLOCK_DURATION);
    throw new BadRequestException(
      `Too many failed attempts. Please try again after ${remainingBlockTime} minutes.`,
    );
  }

  private addOtpData(redisData: OtpRedisData, otp: string): OtpRedisData {
    redisData.otp = otp;
    redisData.otpExpiry = Date.now() + this.OTP_VALIDITY * 1000;
    return redisData;
  }

  private async saveRedisData(
    redisKey: string,
    redisData: OtpRedisData,
    ttl: number,
  ): Promise<void> {
    await this.redisService.set(redisKey, JSON.stringify(redisData), 'EX', ttl);
  }

  private isOtpValid(
    redisData: OtpRedisData,
    userProvidedOtp: string,
  ): boolean {
    return redisData.otp === userProvidedOtp;
  }

  private isOtpValidExpiry(redisData: OtpRedisData): boolean {
    return redisData.otpExpiry ? Date.now() <= redisData.otpExpiry : false;
  }
}
