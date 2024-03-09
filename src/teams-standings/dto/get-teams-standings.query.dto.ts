import { Prisma } from '@prisma/client';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

import { BaseGetEntitiesDto } from '../../base-dto/base-get-entities.dto';
import { CURRENT_YEAR } from '../../_consts/constants';

const columnsNames: string[] = Prisma.dmmf.datamodel.models
  .find((model) => model.name === 'TeamStandings')!
  .fields.map((field) => field.name)
  .filter((columnName) => columnName !== 'team');

export class GetTeamsStandingsQueryDto extends BaseGetEntitiesDto {
  @ApiPropertyOptional({
    name: 'includeTeam',
    default: false,
    description:
      'A boolean flag that specifies whether the related team details to be included in the response or not.',
  })
  @IsOptional()
  @IsBoolean()
  includeTeam: boolean = false;

  @ApiPropertyOptional({
    name: 'season',
    minimum: 1900,
    maximum: CURRENT_YEAR,
    description:
      'Represents the exact year of the season for which team standings are being queried.',
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  season?: number;

  @ApiPropertyOptional({
    name: 'seasonBefore',
    minimum: 1900,
    maximum: CURRENT_YEAR,
    description:
      'Represents the year of the season to filter the team standings being queried previous to that year.',
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  seasonBefore?: number;

  @ApiPropertyOptional({
    name: 'seasonAfter',
    minimum: 1900,
    maximum: CURRENT_YEAR,
    description:
      'Represents the year of the season to filter the team standings being queried after that year.',
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  seasonAfter?: number;

  @ApiPropertyOptional({
    name: 'points',
    minimum: 0,
    maximum: 2000,
    description:
      'Represents the exact number of points which the teams standings contains that are being queried.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000)
  points: number;

  @ApiPropertyOptional({
    name: 'pointsLessThan',
    minimum: 1,
    maximum: 2000,
    description:
      'Represents the number of points to be less than of the provided value to filter the team standings being queried.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2000)
  pointsLessThan?: number;

  @ApiPropertyOptional({
    name: 'pointsMoreThan',
    minimum: 0,
    maximum: 2000,
    description:
      'Represents the number of points to be more than of the provided value to filter the team standings being queried.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000)
  pointsMoreThan?: number;

  @ApiPropertyOptional({
    name: 'teamID',
    minimum: 1,
    description:
      'The team unique identifier to filter the team standings being queried to match that team only.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  teamID?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  teamName?: string;

  @ApiPropertyOptional({
    name: 'sortBy',
    enum: columnsNames,
    default: columnsNames[columnsNames.indexOf('points')],
  })
  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string = columnsNames[columnsNames.indexOf('points')];
}
