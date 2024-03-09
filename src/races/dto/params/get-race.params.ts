import { IsDefined, IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class GetRaceParams {
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  readonly raceID: number;
}
