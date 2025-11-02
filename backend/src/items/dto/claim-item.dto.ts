import { IsNotEmpty, IsString } from 'class-validator';

export class ClaimItemDto {
  @IsString()
  @IsNotEmpty()
  claimedByName: string;

  @IsString()
  @IsNotEmpty()
  claimedByContact: string;
}
