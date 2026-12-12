import { IsBoolean, IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsString() @IsNotEmpty() @MaxLength(150)
  name!: string;

  @IsString() @MaxLength(20)
  phone!: string;

  @IsString() @MaxLength(500)
  address!: string;

  @IsBoolean()
  taxEnabled!: boolean;

  @IsNumber() @Min(0) @Max(100)
  taxRate!: number;

  @IsBoolean()
  serviceChargeEnabled!: boolean;

  @IsNumber() @Min(0) @Max(100)
  serviceChargeRate!: number;
}
