import { IsInt } from 'class-validator';

export class GetCompetitionParams {
  @IsInt()
  competitionID: number;
}
