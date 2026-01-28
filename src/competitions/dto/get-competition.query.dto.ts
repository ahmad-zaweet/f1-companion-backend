import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetCompetitionQueryDto {
  @ApiPropertyOptional({
    description:
      'A `boolean` that specifies whether related races are to be included in the returned competition entity or not.',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  includeRaces: boolean = false;

  @ApiPropertyOptional({
    description:
      'A `boolean` that specifies whether related circuit is to be included in the returned competition entity or not.',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  includeCircuit: boolean = false;
}
