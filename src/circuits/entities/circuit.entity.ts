import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import Decimal from 'decimal.js';
import { Circuit } from '@prisma/client';
import { Transform } from 'class-transformer';
import { CompetitionEntity } from '../../competitions/entities/competition.entity';

export class CircuitEntity implements Partial<Circuit> {
  constructor(partialCircuit: Partial<Circuit>) {
    Object.assign(this, partialCircuit);
  }

  @ApiProperty({
    description: 'Positive integer identifier for the circuit.',
  })
  id: number;

  @ApiPropertyOptional({
    description: 'The official name of the circuit.',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'The URL pointing to an image of the circuit.',
  })
  image?: string;

  @ApiPropertyOptional({
    description: 'The year when the first Grand Prix was held at this circuit.',
  })
  firstGrandPrix?: number;

  @ApiPropertyOptional({
    description: 'The total number of laps for the race held at this circuit.',
  })
  laps?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'The length of the circuit in kilometers.',
  })
  @Transform(({ value }) => Number(value))
  length?: Decimal;

  @ApiPropertyOptional({
    type: Number,
    description:
      'The total race distance covered at the circuit in kilometers.',
  })
  @Transform(({ value }) => Number(value))
  raceDistance?: Decimal;

  @ApiPropertyOptional({
    description:
      'Details of the lap record for the circuit, including time, driver, and year it was set.',
  })
  lapRecord?: object;

  @ApiPropertyOptional({
    description: 'The seating capacity of the circuit.',
  })
  capacity?: number;

  @ApiPropertyOptional({
    description: 'The year the circuit was officially opened.',
  })
  opened?: number;

  @ApiPropertyOptional({
    description: 'The name of the entity or individual that owns the circuit.',
  })
  owner?: string;

  @ApiPropertyOptional({
    description: 'The details of the competition associated with the circuit.',
    type: () => CompetitionEntity,
  })
  competition: CompetitionEntity;
}
