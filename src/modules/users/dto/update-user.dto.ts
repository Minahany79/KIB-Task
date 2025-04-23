import { PartialType } from '@nestjs/mapped-types';
import { IsString, IsEmail, IsStrongPassword } from 'class-validator';
import { CreateUserDto } from 'src/modules/auth/dto/create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsString({ message: 'Name must be a string' })
  name?: string;

  @IsEmail({}, { message: 'Email must be a valid email address' })
  email?: string;

  @IsString({ message: 'Password must be a string' })
  @IsStrongPassword(
    {
      minLength: 8,
      minUppercase: 1,
      minLowercase: 1,
      minSymbols: 1,
    },
    {
      message:
        'Password must be strong (include uppercase, lowercase, numbers, and symbols)',
    },
  )
  password?: string;
}
