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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { CURRENT_YEAR } from '../../_consts/constants';

class LapRecordDto {
  @ApiPropertyOptional({
    description:
      'Optional. The lap record time in the format of M:SS.mmm (minutes:seconds.milliseconds).',
    example: '1:23.456',
    default: null,
  })
  @IsOptional()
  @Matches(new RegExp(/([0-9]):([0-5][0-9]).([0-9][0-9][0-9])/g))
  time: string | null = null;

  @ApiPropertyOptional({
    description: 'Optional. Name of the driver holding the lap record.',
    example: 'Lewis Hamilton',
    default: null,
  })
  @IsOptional()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  driver: string | null = null;

  @ApiPropertyOptional({
    description:
      'Optional. The year when the lap record was set. Must be a numeric string of 4 digits.',
    example: '2020',
    default: null,
    minLength: 4,
    maxLength: 4,
  })
  @IsOptional()
  @IsNumberString({ no_symbols: true })
  @MinLength(4)
  @MaxLength(4)
  year: string | null = null;
}

export class CreateCircuitBodyDto {
  @ApiProperty({
    description:
      'Unique identifier for the circuit. Must be a positive integer.',
    example: 10,
    minimum: 1,
  })
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  id: number;

  @ApiProperty({
    description:
      'The official name of the circuit. Length must be between 3 and 180 characters.',
    example: 'Silverstone Circuit',
    minLength: 3,
    maxLength: 180,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(180)
  name: string;

  @ApiPropertyOptional({
    description:
      'Optional URL pointing to an image of the circuit. The URL must be valid and the length should not exceed 180 characters.',
    example: 'https://example.com/circuit.jpg',
    maxLength: 180,
  })
  @IsOptional()
  @IsUrl()
  @IsNotEmpty()
  @MaxLength(180)
  image?: string;

  @ApiProperty({
    description:
      'The year when the first Grand Prix was held at this circuit. The year must be between 1900 and the current year.',
    example: 2009,
    minimum: 1900,
    maximum: CURRENT_YEAR,
  })
  @IsInt()
  @IsNotEmpty()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrix: number;

  @ApiProperty({
    description:
      'The total number of laps for the race held at this circuit. Must be an integer between 10 and 99.',
    example: 52,
    minimum: 10,
    maximum: 99,
  })
  @IsInt()
  @IsNotEmpty()
  @Min(10)
  @Max(99)
  laps: number;

  @ApiProperty({
    description:
      'The length of the circuit in kilometers. Must be a number between 1.0 and 999.999, with up to three decimal places.',
    example: 5.891,
    minimum: 1.0,
    maximum: 999.999,
  })
  @IsNumber({ maxDecimalPlaces: 3, allowNaN: false, allowInfinity: false })
  @IsNotEmpty()
  @Min(1.0)
  @Max(999.999)
  length: number;

  @ApiProperty({
    description:
      'The total race distance covered at the circuit in kilometers. Must be a number between 1.0 and 999999.999, with up to three decimal places.',
    example: 306.198,
    minimum: 1.0,
    maximum: 999999.999,
  })
  @IsNumber({ maxDecimalPlaces: 3, allowNaN: false, allowInfinity: false })
  @IsNotEmpty()
  @Min(1.0)
  @Max(999999.999)
  raceDistance: number;

  @ApiProperty({
    description:
      'Details of the lap record for the circuit, including time, driver, and year it was set.',
  })
  @IsDefined()
  @ValidateNested()
  @Type(() => LapRecordDto)
  lapRecord: LapRecordDto;

  @ApiPropertyOptional({
    description:
      'Optional. The seating capacity of the circuit. Must be an integer between 100 and 99,999,999.',
    example: 150000,
    minimum: 100,
    maximum: 99999999,
  })
  @IsOptional()
  @IsInt()
  @Min(100)
  @Max(99_999_999)
  capacity?: number;

  @ApiPropertyOptional({
    description:
      'Optional. The year the circuit was officially opened. Must be between 1900 and the current year.',
    example: 1948,
    minimum: 1900,
    maximum: CURRENT_YEAR,
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  opened?: number;

  @ApiPropertyOptional({
    description:
      'Optional. The name of the entity or individual that owns the circuit. Can include letters, marks, and hyphens.',
    example: "British Racing Drivers' Club",
  })
  @IsOptional()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  owner?: string;

  @ApiPropertyOptional({
    description:
      'Optional. An identifier for the competition associated with this circuit. Must be a positive integer.',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  competitionID?: number;
}
