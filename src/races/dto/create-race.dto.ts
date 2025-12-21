import { Status, Type } from '@prisma/client';
import { Type as typeTransformer } from 'class-transformer';
import {
  IsAlpha,
  IsDefined,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

const CURRENT_YEAR = new Date().getFullYear();

class LapsDto {
  @IsDefined()
  @IsInt()
  @IsPositive()
  total: number | null = null;

  @ValidateIf(
    (object: LapsDto, value) => object.total !== null && value <= object.total,
  )
  @IsOptional()
  @IsInt()
  @IsPositive()
  current: number | null = null;
}

class FastestLapDto {
  @IsOptional()
  @Matches(new RegExp(/([0-9]):([0-5][0-9]).([0-9][0-9][0-9])/g))
  time: string | null = null;

  @IsOptional()
  @IsInt()
  @IsPositive()
  driverID: number | null = null;
}

export class CreateRaceDto {
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  id: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  competitionID: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  circuitID: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Min(1900)
  @Max(2100)
  season: number = CURRENT_YEAR;

  @IsDefined()
  @IsNotEmpty()
  @IsEnum(Type)
  type: Type;

  @IsDefined()
  @IsNotEmpty()
  @ValidateNested()
  @typeTransformer(() => LapsDto)
  laps: LapsDto;

  @IsOptional()
  @ValidateNested()
  @typeTransformer(() => FastestLapDto)
  fastestLap: FastestLapDto;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3, allowNaN: false, allowInfinity: false })
  @IsNotEmpty()
  @Min(1.0)
  @Max(999999.999)
  distance: number | null = null;

  @IsDefined()
  @IsNotEmpty()
  date: Date;

  @IsOptional()
  @IsAlpha()
  @MaxLength(180)
  weather?: string | null = null;

  @IsEnum(Status)
  status: Status = 'SCHEDULED';
}
