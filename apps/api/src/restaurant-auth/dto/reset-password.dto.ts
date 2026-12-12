import { IsString, MinLength, Matches } from 'class-validator';

export class RestaurantResetPasswordDto {
  @IsString()
  @MinLength(20)
  token!: string;

  @IsString()
  @MinLength(12)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/, {
    message: 'Password needs uppercase, lowercase, number and symbol',
  })
  newPassword!: string;
}