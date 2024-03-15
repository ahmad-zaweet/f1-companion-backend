import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsPositive,
  Max,
  Min,
} from 'class-validator';
import { CURRENT_YEAR } from '../../../_consts/constants';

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
