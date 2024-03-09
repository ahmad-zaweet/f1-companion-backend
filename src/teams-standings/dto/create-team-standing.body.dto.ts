import { IsInt, IsNotEmpty, IsPositive, Max, Min } from 'class-validator';
import { CURRENT_YEAR } from '../../_consts/constants';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamStandingBodyDto {
  @ApiProperty({
    example: 1,
    type: Number,
    minimum: 1,
    description: 'The unique identifier of the team.',
  })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  teamID: number;

  @ApiProperty({
    example: CURRENT_YEAR,
    type: Number,
    maximum: CURRENT_YEAR,
    description: 'The season of the team standing result.',
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  season: number;

  @ApiProperty({
    example: 100,
    type: Number,
    minimum: 0,
    maximum: 2000,
    description: 'The points that the team has accumulated in the season.',
  })
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(2000)
  points: number;
}
