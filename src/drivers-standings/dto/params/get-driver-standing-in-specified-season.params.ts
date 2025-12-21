import { ApiProperty } from '@nestjs/swagger';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsPositive,
  Max,
  Min,
} from 'class-validator';
import { CURRENT_YEAR } from '../../../_consts/constants';

/**
 * Defines the parameters for retrieving a driver's standing for a specific season.
 */
export class GetDriverStandingInSpecifiedSeasonParams {
  @ApiProperty({
    description: 'The unique identifier of the driver.',
    example: 1,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  readonly driverID: number;

  @ApiProperty({
    description: 'The championship season year.',
    example: 2023,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  readonly season: number;
}
