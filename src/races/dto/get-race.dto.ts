import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';

export class GetRaceDto {
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  readonly includeCompetition: boolean = false;

  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  readonly includeCircuit: boolean = false;

  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  readonly includeFastestLap: boolean = true;
}
