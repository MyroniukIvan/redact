import { IsNotEmpty, IsString } from 'class-validator';

export class OptOutDto {
  @IsNotEmpty()
  @IsString()
  externalProfileId: string;
}
