import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TeamStandings } from '@prisma/client';
import { TeamEntity } from '../../teams/entities/team.entity';
import Decimal from 'decimal.js';
import { Transform } from 'class-transformer';

export class TeamStandingEntity implements Partial<TeamStandings> {
  constructor(partialTeamStandings: Partial<TeamStandings>) {
    Object.assign(this, partialTeamStandings);
  }

  @ApiProperty({
    required: true,
    description:
      'The unique identifier of the team that this standing result belongs to.',
    uniqueItems: true,
    example: 3,
  })
  teamID: number;

  @ApiProperty({
    required: true,
    description:
      'The year that corresponds to the season that the team standing result belongs to.',
    example: 2023,
  })
  season: number;

  @ApiProperty({
    required: true,
    description: 'The number of points that the team has accumulated.',
    example: 406,
  })
  @Transform(({ value }) => Number(value))
  points: Decimal;

  @ApiPropertyOptional({
    description: 'The details of the team that the standing result belongs to.',
  })
  team: TeamEntity;
}
