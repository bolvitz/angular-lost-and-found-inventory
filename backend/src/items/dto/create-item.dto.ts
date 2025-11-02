import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDateString()
  @IsNotEmpty()
  dateFound: string;

  @IsString()
  @IsNotEmpty()
  turnoverPersonName: string;

  @IsUUID()
  @IsNotEmpty()
  campusId: string;

  @IsDateString()
  @IsNotEmpty()
  dateDeadlineUnclaimed: string;

  @IsString()
  @IsOptional()
  remarks?: string;
}
