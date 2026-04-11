import {
  IsAlpha,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
} from "class-validator"
import { BaseGetEntitiesDto } from "../../base-dto/base-get-entities.dto"

const CURRENT_YEAR: number = new Date().getUTCFullYear()

const columnsNames: string[] = [
  "id",
  "name",
  "logo",
  "base",
  "firstTeamEntry",
  "worldChampionships",
  "highestRaceFinish",
  "polePositions",
  "fastestLaps",
  "president",
  "director",
  "technicalManager",
  "chassis",
  "engine",
  "tyres",
]

export class GetTeamsDto extends BaseGetEntitiesDto {
  @IsOptional()
  @IsString()
  @IsAlpha()
  @IsNotEmpty()
  base?: string

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstTeamEntry?: number

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstTeamEntryBefore?: number

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstTeamEntryAfter?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  worldChampionships?: number

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  worldChampionshipsLessThan?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  worldChampionshipsMoreThan?: number

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(0)
  @Max(999)
  polePositions?: number

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(999)
  polePositionsLessThan?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(999)
  polePositionsMoreThan?: number

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(999)
  fastestLaps?: number

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(999)
  fastestLapsMoreThan?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(999)
  fastestLapsLessThan?: number

  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string
}
