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
  MaxLength,
  Min,
} from "class-validator"
import { BaseGetEntitiesDto } from "../../base-dto/base-get-entities.dto"

const columnsNames: string[] = [
  "id",
  "name",
  "abbreviation",
  "image",
  "nationalityID",
  "countryID",
  "birthdate",
  "birthplace",
  "number",
  "grandsPrixEntered",
  "worldChampionships",
  "podiums",
  "highestRaceFinish",
  "highestGridPosition",
  "careerPoints",
]

export class GetDriversDto extends BaseGetEntitiesDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  @MaxLength(180)
  name?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999)
  grandsPrixEntered?: number

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999)
  grandsPrixEnteredLessThan?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99_998)
  grandsPrixEnteredMoreThan?: number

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
  podiums?: number

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(999)
  podiumsLessThan?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(999)
  podiumsMoreThan?: number

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999.999)
  careerPoints?: number

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999.999)
  careerPointsLessThan?: number

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999.999)
  careerPointsMoreThan?: number

  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string

  @IsOptional()
  @IsBoolean()
  includeCountry?: boolean = true

  @IsOptional()
  @IsBoolean()
  includeNationality?: boolean = true

  @IsOptional()
  @IsBoolean()
  includeTeams?: boolean = false

  @IsOptional()
  @IsBoolean()
  includeRaceFastestLaps?: boolean = false

  @IsOptional()
  @IsBoolean()
  includeDriverStandings?: boolean = false
}
