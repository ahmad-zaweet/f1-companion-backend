import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';

export class GetCircuitDto {
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  includeCompetition: boolean = false;
}
