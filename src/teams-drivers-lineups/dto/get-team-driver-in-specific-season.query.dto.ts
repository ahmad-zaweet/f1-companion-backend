import { GetTeamsDriversLineupQueryDto } from './get-teams-drivers-lineup.query.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetTeamDriverInSpecificSeasonQueryDto
  implements Partial<GetTeamsDriversLineupQueryDto>
{
  constructor(partial: Partial<GetTeamsDriversLineupQueryDto>) {
    const { includeDriver, includeTeam } = partial;
    Object.assign(this, { includeDriver, includeTeam });
  }

  @ApiPropertyOptional({
    name: 'includeDriver',
    description:
      'A boolean flag that specifies whether the driver details are to be included in the response.',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  includeDriver: boolean = true;

  @ApiPropertyOptional({
    name: 'includeTeam',
    description:
      'A boolean flag that specifies whether the team details are to be included in the response.',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  includeTeam: boolean = true;
}
