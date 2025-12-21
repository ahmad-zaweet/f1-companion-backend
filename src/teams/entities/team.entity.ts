import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Team } from '@prisma/client';
import { Transform } from 'class-transformer';

interface HighestRaceFinish {
  position: number;
  number: number;
}

export class TeamEntity implements Partial<Team> {
  constructor(partialTeam: Partial<Team>) {
    Object.assign(this, partialTeam);
  }

  @ApiProperty()
  id: number;

  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  base?: string;

  @ApiPropertyOptional()
  firstTeamEntry?: number;

  @ApiPropertyOptional()
  worldChampionships?: number;

  @ApiPropertyOptional()
  polePositions?: number;

  @ApiPropertyOptional()
  fastestLaps?: number;

  @ApiPropertyOptional()
  president?: string;

  @ApiPropertyOptional()
  director?: string;

  @ApiPropertyOptional()
  technicalManager?: string;

  @ApiPropertyOptional()
  chassis?: string;

  @ApiPropertyOptional()
  engine?: string;

  @ApiPropertyOptional()
  tyres?: string;

  @ApiPropertyOptional()
  @Transform(
    ({ value }: { value: HighestRaceFinish }) =>
      `${value.position}(x${value.number})`,
  )
  highestRaceFinish?: string;
}
