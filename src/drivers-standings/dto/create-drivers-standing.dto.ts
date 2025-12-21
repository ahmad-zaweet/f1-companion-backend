import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
} from 'class-validator';

export class CreateDriversStandingDto {
  @ApiProperty({
    description: 'The ID of the driver.',
    example: 44,
    minimum: 1,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  driverID: number;

  @ApiProperty({
    description: 'The season year.',
    example: 2023,
    minimum: 1950,
    maximum: 2100,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @Min(1950)
  @Max(2100)
  season: number;

  @ApiProperty({ description: 'The ID of the team.', example: 9, minimum: 1 })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  teamID: number;

  @ApiProperty({
    description: 'Total points accumulated.',
    example: 400.5,
    minimum: 0,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  points: number;

  @ApiProperty({
    description: 'Number of wins in the season.',
    example: 10,
    minimum: 0,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  wins: number;

  @ApiPropertyOptional({
    description: 'Points behind the leader.',
    example: 50,
    minimum: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  behind: number | undefined;

  @ApiProperty({
    description: 'The standing position.',
    example: 1,
    minimum: 1,
  })
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  position: number;
}
