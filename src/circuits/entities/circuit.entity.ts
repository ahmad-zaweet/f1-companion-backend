import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import Decimal from 'decimal.js';
import { Circuit } from '@prisma/client';
import { Transform } from 'class-transformer';
import { CompetitionEntity } from '../../competitions/entities/competition.entity';

export class CircuitEntity implements Partial<Circuit> {
  constructor(partialCircuit: Partial<Circuit>) {
    Object.assign(this, partialCircuit);
  }

  @ApiProperty()
  id: number;

  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  image?: string;

  @ApiPropertyOptional()
  firstGrandPrix?: number;

  @ApiPropertyOptional()
  laps?: number;

  @ApiPropertyOptional()
  @Transform(({ value }) => Number(value))
  length?: Decimal;

  @ApiPropertyOptional()
  @Transform(({ value }) => Number(value))
  raceDistance?: Decimal;

  @ApiPropertyOptional()
  lapRecord?: object;

  @ApiPropertyOptional()
  capacity?: number;

  @ApiPropertyOptional()
  opened?: number;

  @ApiPropertyOptional()
  owner?: string;

  @ApiPropertyOptional()
  competition: CompetitionEntity;
}
