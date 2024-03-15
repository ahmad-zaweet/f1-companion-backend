import { IsDefined, IsInt, IsNotEmpty, IsPositive, Max } from 'class-validator';
import { CURRENT_YEAR } from '../../../_consts/constants';

export class GetTeamDriverLineupInSpecificSeasonParams {
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Max(CURRENT_YEAR)
  readonly season: number;

  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  readonly teamID: number;

  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  readonly driverID: number;
}
