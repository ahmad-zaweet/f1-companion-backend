import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';

export class GetTeamStandingsQueryDto {
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  readonly includeTeam: boolean = false;
}
