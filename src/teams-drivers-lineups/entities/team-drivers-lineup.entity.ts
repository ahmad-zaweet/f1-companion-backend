import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Team, TeamDriversLineup } from '@prisma/client';

import { Transform } from 'class-transformer';
import { DriverEntity } from '../../drivers/entities/driver.entity';
import { DriverWithNationalityAndCountry } from '../../drivers/types/driver-with-nationality-and-country';
import { TeamEntity } from '../../teams/entities/team.entity';

export class TeamDriversLineupEntity implements Partial<TeamDriversLineup> {
  constructor(partialTeamDriversLineup: Partial<TeamDriversLineup>) {
    Object.assign(this, partialTeamDriversLineup);
  }

  @ApiProperty({
    required: true,
    description:
      'The unique identifier of the team that contains the drivers lineups.',
    uniqueItems: true,
    example: 3,
  })
  teamID: number;

  @ApiProperty({
    required: true,
    description:
      "The unique identifier of the driver that is part of a team's drivers lineup.",
    uniqueItems: true,
    example: 5,
  })
  driverID: number;

  @ApiProperty({
    required: true,
    description:
      'The year that corresponds to the season that a team has a certain drivers lineup.',
    example: 2023,
  })
  season: number;

  @ApiPropertyOptional({
    description: 'The details of a team that has a certain drivers lineup.',
  })
  @Transform(({ value }: { value: Partial<Team> }) => new TeamEntity(value))
  team: TeamEntity;

  @ApiPropertyOptional({
    description:
      "The details of a driver that belongs to a team's drivers lineup.",
  })
  @Transform(
    ({ value }: { value: Partial<DriverWithNationalityAndCountry> }) =>
      new DriverEntity(value),
  )
  driver: DriverEntity;
}
