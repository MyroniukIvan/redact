import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateIdentityDto {
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  city?: string;
}
