import { ApiProperty } from '@nestjs/swagger';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsPositive,
  Max,
  Min,
} from 'class-validator';
import { CURRENT_YEAR } from '../../_consts/constants';

export class CreateTeamsDriversLineupBodyDto {
  @ApiProperty({
    name: 'teamID',
    description:
      'The unique identifier of the team to create a driver lineup for.',
    required: true,
    type: Number,
    minimum: 1,
    example: 3,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  teamID: number;

  @ApiProperty({
    name: 'driverID',
    description:
      'The unique identifier of the driver to connect a team driver lineup for.',
    required: true,
    type: Number,
    minimum: 1,
    example: 12,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  driverID: number;

  @ApiProperty({
    name: 'season',
    description:
      'The year of the racing season for which the team and driver lineup is being created. Must be a year between 1900 and the current year.',
    type: Number,
    minimum: 1900,
    maximum: CURRENT_YEAR,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Min(1900)
  @Max(CURRENT_YEAR)
  season: number;
}
