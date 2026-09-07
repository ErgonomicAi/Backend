import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
export class RegisterDto {
  @IsString() @IsNotEmpty() name!: string;
  @IsEmail() email!: string;
  @MinLength(8) password!: string;
  @IsString() @IsNotEmpty() termsVersion!: string;
}
export class LoginDto { @IsEmail() email!: string; @IsString() password!: string; }
