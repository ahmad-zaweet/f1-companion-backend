import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetCircuitQueryDto {
  @ApiPropertyOptional({
    description:
      'A `boolean` that specifies whether the competition are to be included in the response or not.',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  includeCompetition: boolean = false;
}
