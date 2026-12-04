import { IsNotEmpty } from 'class-validator';

export class LoginUserDto {
  @IsNotEmpty({ message: 'Account name is required' })
  accountName: string;

  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}
