import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {CURRENT_YEAR} from '../../_consts/constants';

class LapRecordDto {
  @IsOptional()
  @Matches(new RegExp(/([0-9]):([0-5][0-9]).([0-9][0-9][0-9])/g))
  time: string | null = null;

  @IsOptional()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  driver: string | null = null;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  @MinLength(4)
  @MaxLength(4)
  year: string | null = null;
}

export class CreateCircuitDto {
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  id: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  name: string;

  @IsOptional()
  @IsUrl()
  @IsNotEmpty()
  @MaxLength(180)
  image?: string;

  @IsInt()
  @IsNotEmpty()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrix: number;

  @IsInt()
  @IsNotEmpty()
  @Min(10)
  @Max(99)
  laps: number;

  @IsNumber({ maxDecimalPlaces: 3, allowNaN: false, allowInfinity: false })
  @IsNotEmpty()
  @Min(1.0)
  @Max(999.999)
  length: number;

  @IsNumber({ maxDecimalPlaces: 3, allowNaN: false, allowInfinity: false })
  @IsNotEmpty()
  @Min(1.0)
  @Max(999999.999)
  raceDistance: number;

  @IsDefined()
  @ValidateNested()
  @Type(() => LapRecordDto)
  lapRecord: LapRecordDto;

  @IsOptional()
  @IsInt()
  @Min(100)
  @Max(99_999_999)
  capacity?: number;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  opened?: number;

  @IsOptional()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  owner?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  competitionID?: number;
}
