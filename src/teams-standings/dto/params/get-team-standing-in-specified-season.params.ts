import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsPositive,
  Max,
  Min,
} from 'class-validator';

const CURRENT_YEAR: number = new Date().getUTCFullYear();

export class GetTeamStandingInSpecifiedSeasonParams {
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  readonly teamID: number;

  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  readonly season: number;
}
