import {
  IsAlpha, IsDate,
  IsDateString,
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl, Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class HighestRaceFinishDto {
  @IsPositive()
  @IsInt()
  @Max(30)
  position: number;

  @IsPositive()
  @IsInt()
  @Max(999)
  number: number;
}

export class CreateDriverDto {
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  id: number;

  @IsString()
  @IsNotEmpty()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  @MaxLength(180)
  name: string;

  @IsNotEmpty()
  @IsAlpha()
  @MaxLength(3)
  abbreviation: string;

  @IsOptional()
  @IsUrl()
  image: string | null = null;

  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  nationalityID: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  countryID: number;

  @IsNotEmpty()
  @IsDate()
  birthdate: Date;

  @IsNotEmpty()
  @IsString()
  @MaxLength(180)
  birthplace: string;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Max(999)
  number: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Max(99_999)
  grandsPrixEntered: number;

  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(999)
  worldChampionships: number;

  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(999)
  podiums: number;

  @IsDefined()
  @ValidateNested()
  @Type(() => HighestRaceFinishDto)
  highestRaceFinish: HighestRaceFinishDto;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Max(30)
  highestGridPosition: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3, allowNaN: false, allowInfinity: false })
  @Min(0.0)
  @Max(999_999.999)
  careerPoints: number;
}
