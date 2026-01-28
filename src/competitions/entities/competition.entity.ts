import { Competition } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RaceEntity } from '@/races/entities/race.entity';
import { CircuitEntity } from '@/circuits/entities/circuit.entity';
import { IsPositive } from 'class-validator';

export class CompetitionEntity implements Competition {
  constructor(competition: Competition) {
    Object.assign(this, competition);
  }

  @ApiProperty({
    description: 'Positive unique integer identifier for the competition.',
    uniqueItems: true,
    readOnly: true,
    example: 5,
  })
  @IsPositive()
  id: number;

  @ApiProperty({
    description: 'The official name of the competition.',
    example: 'Netherlands Grand Prix',
  })
  name: string;

  @ApiPropertyOptional({
    description: 'The country where the competition is held.',
    example: 'Netherlands',
  })
  country: string | null;

  @ApiPropertyOptional({
    description: 'The city where the competition is held.',
    example: 'Zandvoort',
  })
  city: string | null;

  @ApiPropertyOptional({
    description: 'The details of the races associated with the competition.',
    type: () => [RaceEntity],
  })
  races: RaceEntity[];

  @ApiPropertyOptional({
    description: 'The details of the circuit associated with the competition.',
    type: () => CircuitEntity,
  })
  circuit: CircuitEntity;
}
