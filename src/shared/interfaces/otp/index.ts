export interface OtpRedisData {
  attempts: number;
  isBlocked: boolean;
  blockedUntil?: number;
  otp?: string;
  otpExpiry?: number;
}
