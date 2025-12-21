import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { BaseGetEntitiesDto } from 'src/base-dto/base-get-entities.dto';

export class GetDriversStandingsDto extends BaseGetEntitiesDto {
  @ApiPropertyOptional({
    name: 'season',
    description: 'The season to filter by.',
    example: 2023,
  })
  @IsOptional()
  @IsInt()
  season?: number;

  @ApiPropertyOptional({
    name: 'position',
    description: 'The position to filter by.',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  position?: number;

  @ApiPropertyOptional({
    name: 'points',
    description: 'The points to filter by.',
    example: 575,
  })
  @IsOptional()
  @IsInt()
  points?: number;

  @ApiPropertyOptional({
    name: 'wins',
    description: 'The number of wins to filter by.',
    example: 19,
  })
  @IsOptional()
  @IsInt()
  wins?: number;

  @ApiPropertyOptional({
    name: 'sortBy',
    description: 'The field to sort by.',
    example: 'position',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    name: 'includeDriver',
    default: false,
    description:
      'A boolean flag that specifies whether the related driver details to be included in the response or not.',
  })
  @IsOptional()
  @IsBoolean()
  includeDriver?: boolean = false;

  @ApiPropertyOptional({
    name: 'includeTeam',
    default: false,
    description:
      'A boolean flag that specifies whether the related team details to be included in the response or not.',
  })
  @IsOptional()
  @IsBoolean()
  includeTeam?: boolean = false;
}
