import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';

const CURRENT_YEAR: number = new Date().getUTCFullYear();

class HighestRaceFinishDto {
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  @Max(40)
  position: number;

  @IsInt()
  @IsNotEmpty()
  @Min(1)
  @Max(999)
  number: number;
}

export class CreateTeamDto {
  @IsInt()
  @IsNotEmpty()
  id: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  base: string;

  @IsInt()
  @IsNotEmpty()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstTeamEntry: number;

  @IsInt()
  @IsNotEmpty()
  @Min(0)
  @Max(100)
  worldChampionships: number;

  @IsInt()
  @IsNotEmpty()
  @Min(0)
  @Max(999)
  polePositions: number;

  @IsInt()
  @IsNotEmpty()
  @Min(0)
  @Max(999)
  fastestLaps: number;

  @IsString()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  president: string;

  @IsString()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  director: string;

  @IsString()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  technicalManager: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  chassis: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  engine: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  tyres: string = 'Pirelli';

  @IsDefined()
  @ValidateNested()
  @Type(() => HighestRaceFinishDto)
  highestRaceFinish: object;
}
