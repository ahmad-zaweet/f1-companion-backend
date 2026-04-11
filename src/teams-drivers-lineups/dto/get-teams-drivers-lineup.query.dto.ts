import { ApiPropertyOptional } from "@nestjs/swagger"
import { Prisma } from "@prisma/client"
import { IsBoolean, IsIn, IsInt, IsOptional, Max, Min } from "class-validator"
import { CURRENT_YEAR } from "../../_consts/constants"
import { BaseGetEntitiesDto } from "../../base-dto/base-get-entities.dto"

const columnsNames: string[] =
  Prisma.dmmf.datamodel.models
    .find((model) => model.name === "TeamDriversLineup")
    ?.fields.map((field) => field.name)
    .filter((columnName) => columnName !== "team" && columnName !== "driver") ??
  []

export class GetTeamsDriversLineupQueryDto extends BaseGetEntitiesDto {
  @ApiPropertyOptional({
    name: "includeTeam",
    default: false,
    description:
      "A boolean flag that specifies whether the team details are to be included in the response or not.",
  })
  @IsOptional()
  @IsBoolean()
  includeTeam: boolean = false

  @ApiPropertyOptional({
    name: "includeDrivers",
    default: false,
    description:
      "A boolean flag that specifies whether the driver's details are to be included in the response or not.",
  })
  @IsOptional()
  @IsBoolean()
  includeDriver: boolean = false

  @ApiPropertyOptional({
    name: "driverID",
    minimum: 1,
    description:
      "Unique identifier of a driver. Filters the response to only include teams with this driver in their lineup for the specified season.",
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  driverID?: number

  @ApiPropertyOptional({
    name: "teamID",
    minimum: 1,
    description:
      "Unique identifier of a team. Filters the response to only include lineups associated with this specific team.",
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  teamID?: number

  @ApiPropertyOptional({
    name: "season",
    minimum: 1900,
    maximum: CURRENT_YEAR,
    description:
      "The year of the season to filter team-driver lineups. Only lineups from this specific year are included in the response.",
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  season?: number

  @ApiPropertyOptional({
    name: "seasonBefore",
    minimum: 1900,
    maximum: CURRENT_YEAR,
    description:
      "Filters the response to include team-driver lineups from seasons before the specified year.",
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  seasonBefore?: number

  @ApiPropertyOptional({
    name: "seasonAfter",
    minimum: 1900,
    maximum: CURRENT_YEAR,
    description:
      "Filters the response to include team-driver lineups from seasons after the specified year.",
  })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  seasonAfter?: number

  @ApiPropertyOptional({
    name: "sortBy",
    enum: columnsNames,
    default: columnsNames[columnsNames.indexOf("season")],
    description:
      "Determines the sorting order of the response based on specified column names. Defaults to sorting by the `season` column.",
  })
  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string = columnsNames[columnsNames.indexOf("season")]
}
