import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Driver, DriverStandings, Team } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Represents a driver's standing in the championship.
 */
export class DriversStandingEntity implements Partial<DriverStandings> {
  constructor(partialDriverStanding: Partial<DriverStandings>) {
    Object.assign(this, partialDriverStanding);
  }

  @ApiProperty({
    description:
      'Driver information including name, nationality, and other details',
  })
  driver: Driver;

  @ApiProperty({
    description:
      'Team information including name, constructor details, and colors',
  })
  team: Team;

  @ApiProperty({
    description: 'The Formula 1 season year for these standings',
    example: 2024,
  })
  season: number;

  @ApiProperty({
    description: 'Total championship points accumulated by the driver',
    example: 258.5,
    type: 'number',
  })
  points: Decimal;

  @ApiPropertyOptional({
    description: 'Number of race wins achieved by the driver this season',
    example: 7,
  })
  wins?: number;

  @ApiPropertyOptional({
    description:
      'Points gap behind the championship leader (null if driver is leading)',
    example: 25.5,
    nullable: true,
  })
  behind?: Decimal | null;

  @ApiPropertyOptional({
    description: 'Current position in the drivers championship standings',
    example: 2,
  })
  position?: number;
}
