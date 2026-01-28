import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Race, Status, Type } from '@prisma/client';
import { Transform } from 'class-transformer';
import Decimal from 'decimal.js';

import { CompetitionEntity } from '../../competitions/entities/competition.entity';
import { CircuitEntity } from '../../circuits/entities/circuit.entity';
import { FastestLapEntity } from './fastestLap.entity';

export class RaceEntity implements Partial<Race> {
  /**
   * Represents a RaceEntity.
   */
  constructor(partialRace: Partial<Race>) {
    Object.assign(this, partialRace);
  }

  @ApiProperty()
  id: number;

  @ApiPropertyOptional()
  season?: number;

  @ApiPropertyOptional()
  type?: Type;

  @ApiPropertyOptional()
  laps?: object;

  @ApiPropertyOptional()
  @Transform(({ value }) => Number(value))
  distance?: Decimal;

  @ApiPropertyOptional()
  date?: Date;

  @ApiPropertyOptional()
  weather?: string;

  @ApiPropertyOptional()
  status?: Status;

  @ApiPropertyOptional({ type: () => CompetitionEntity })
  competition: CompetitionEntity;

  @ApiPropertyOptional({ type: () => CircuitEntity })
  circuit: CircuitEntity;

  @ApiPropertyOptional()
  fastestLap: FastestLapEntity;
}
