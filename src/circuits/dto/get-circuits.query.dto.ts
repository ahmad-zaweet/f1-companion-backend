import { ApiPropertyOptional } from "@nestjs/swagger"

import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  Min,
} from "class-validator"

import { BaseGetEntitiesDto } from "../../base-dto/base-get-entities.dto"

const CURRENT_YEAR: number = new Date().getUTCFullYear()

const columnsNames: string[] = [
  "id",
  "name",
  "image",
  "competitionID",
  "firstGrandPrix",
  "laps",
  "length",
  "raceDistance",
  "lapRecord",
  "capacity",
  "opened",
  "owner",
]

export class GetCircuitsQueryDto extends BaseGetEntitiesDto {
  @ApiPropertyOptional({
    default: false,
    description:
      "A boolean flag that specifies whether the competition are to be included in the response or not.",
  })
  @IsOptional()
  @IsNotEmpty()
  @IsBoolean()
  includeCompetition?: boolean = false

  @ApiPropertyOptional({
    description:
      "Filters the circuit to have the specified name or a word containing it. It supports unicode letters and hyphens.",
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  name?: string

  @ApiPropertyOptional({
    description:
      "Filters circuits that hosted their first Grand Prix in the specified year.",
    minimum: 1900,
    maximum: CURRENT_YEAR,
    example: 2000,
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrix?: number

  @ApiPropertyOptional({
    description:
      "Filters circuits that hosted their first Grand Prix before the specified year.",
    minimum: 1900,
    maximum: CURRENT_YEAR,
    example: 2010,
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrixBefore?: number

  @ApiPropertyOptional({
    description:
      "Filters circuits that hosted their first Grand Prix after the specified year.",
    minimum: 1900,
    maximum: CURRENT_YEAR,
    example: 1980,
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrixAfter?: number

  @ApiPropertyOptional({
    description:
      "Filters circuits that host races which have exactly the specified number of laps.",
    minimum: 1,
    maximum: 100,
    example: 53,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  laps?: number

  @ApiPropertyOptional({
    description:
      "Filters circuits with races that have more than the specified number of laps.",
    minimum: 1,
    maximum: 100,
    example: 50,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  lapsMoreThan?: number

  @ApiPropertyOptional({
    description:
      "Filters circuits with races that have fewer than the specified number of laps.",
    minimum: 1,
    maximum: 100,
    example: 60,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  lapsLessThan?: number

  @ApiPropertyOptional({
    name: "sortBy",
    enum: columnsNames,
    default: columnsNames[columnsNames.indexOf("firstGrandPrix")],
    description:
      "Determines the sorting order of the response based on specified column names. Defaults to sorting by the `firstGrandPrix` column.",
  })
  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string
}
