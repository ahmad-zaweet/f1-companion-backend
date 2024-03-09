import { IsInt, IsNotEmpty } from 'class-validator';

export class GetTeamParams {
  @IsInt()
  @IsNotEmpty()
  teamID: number;
}
