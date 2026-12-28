import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Lowercase } from '../../../common/transformers/lowercase.transformer';

export class LoginDto {
  @Lowercase()
  @IsEmail({}, { message: 'Please use a valid e-mail' })
  @IsNotEmpty({ message: 'E-mail is mandatory' })
  email: string;

  @IsString()
  @MinLength(6, {
    message: 'Password must contain at least 6 characters',
  })
  @IsNotEmpty({ message: 'Password is mandatory' })
  password: string;
}
