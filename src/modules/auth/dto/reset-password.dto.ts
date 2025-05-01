import {
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  Length,
} from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @Length(6, 6)
  @IsNotEmpty({ message: 'OTP is required' })
  otp: string;

  @IsNotEmpty({ message: 'New password is required' })
  @IsStrongPassword(
    {
      minLength: 8,
      minUppercase: 1,
      minLowercase: 1,
      minSymbols: 1,
    },
    {
      message:
        'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one symbol',
    },
  )
  newPassword: string;
}
