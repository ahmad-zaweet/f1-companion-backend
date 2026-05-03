import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

/**
 * Entity representing a driver's championship position and statistics for a specific season.
 */
export class ChampionshipPositionEntity {
  @ApiProperty({ description: "The season year." })
  season: number

  @ApiProperty({ description: "Championship finishing position." })
  position: number

  @ApiProperty({ description: "Total points scored that season." })
  points: number

  @ApiProperty({ description: "Total race wins that season." })
  wins: number
}

/**
 * Entity representing a comprehensive career summary for a driver.
 */
export class DriverCareerSummaryEntity {
  @ApiProperty({ description: "The unique identifier of the driver." })
  driverID: number

  @ApiProperty({ description: "The full name of the driver." })
  name: string

  @ApiProperty({ description: "Total number of seasons competed." })
  totalSeasons: number

  @ApiProperty({ description: "Total number of Grands Prix entered." })
  grandsPrixEntered: number

  @ApiProperty({ description: "Total race wins across career." })
  totalWins: number

  @ApiProperty({ description: "Win rate as a fraction of races entered." })
  winRate: number

  @ApiProperty({ description: "Total podium finishes across career." })
  totalPodiums: number

  @ApiProperty({ description: "Podium rate as a fraction of races entered." })
  podiumRate: number

  @ApiProperty({
    description: "Total championship points scored across career.",
  })
  totalPoints: number

  @ApiProperty({ description: "Average points scored per season." })
  avgPointsPerSeason: number

  @ApiProperty({ description: "Number of World Championship titles won." })
  worldChampionships: number

  @ApiPropertyOptional({
    type: () => ChampionshipPositionEntity,
    description: "The season with the best championship result.",
  })
  bestSeason: ChampionshipPositionEntity | null

  @ApiPropertyOptional({
    type: () => ChampionshipPositionEntity,
    description: "The season with the worst championship result.",
  })
  worstSeason: ChampionshipPositionEntity | null

  @ApiProperty({
    type: () => [ChampionshipPositionEntity],
    description: "Championship positions for each season competed.",
  })
  championshipPositions: ChampionshipPositionEntity[]

  @ApiProperty({ description: "Number of fastest laps recorded." })
  fastestLapCount: number
}

/**
 * Entity representing the drivers' champion of a specific season.
 */
export class SeasonChampionEntity {
  @ApiProperty({ description: "The unique identifier of the driver." })
  driverID: number

  @ApiProperty({ description: "The name of the driver." })
  name: string

  @ApiProperty({ description: "Total championship points scored." })
  points: number
}

/**
 * Entity representing the constructors' champion of a specific season.
 */
export class ConstructorChampionEntity {
  @ApiProperty({ description: "The unique identifier of the team." })
  teamID: number

  @ApiProperty({ description: "The name of the team." })
  name: string

  @ApiProperty({ description: "Total championship points scored." })
  points: number
}

/**
 * Entity representing the driver with the most wins in a specific season.
 */
export class MostWinsEntity {
  @ApiProperty({ description: "The unique identifier of the driver." })
  driverID: number

  @ApiProperty({ description: "The name of the driver." })
  name: string

  @ApiProperty({ description: "Number of race wins in the season." })
  wins: number
}

/**
 * Entity representing the details of the closest championship battle in a season.
 */
export class ClosestBattleEntity {
  @ApiProperty({
    description: "Points difference between first and second place.",
  })
  pointsDifference: number

  @ApiProperty({ description: "Name of the second-place driver." })
  secondPlace: string
}

/**
 * Entity representing a high-level summary of an F1 season.
 */
export class SeasonSummaryEntity {
  @ApiProperty({ description: "The F1 season year." })
  season: number

  @ApiProperty({ description: "Total number of races held in the season." })
  totalRaces: number

  @ApiPropertyOptional({
    type: () => SeasonChampionEntity,
    description: "The drivers' champion for the season.",
  })
  champion: SeasonChampionEntity | null

  @ApiPropertyOptional({
    type: () => ConstructorChampionEntity,
    description: "The constructors' champion for the season.",
  })
  constructorChampion: ConstructorChampionEntity | null

  @ApiPropertyOptional({
    type: () => MostWinsEntity,
    description: "The driver with the most race wins in the season.",
  })
  mostWins: MostWinsEntity | null

  @ApiPropertyOptional({
    type: () => ClosestBattleEntity,
    description: "Details of the closest championship battle.",
  })
  closestBattle: ClosestBattleEntity | null

  @ApiProperty({
    description: "Total number of fastest laps set in the season.",
  })
  totalFastestLaps: number
}

/**
 * Entity representing summary career statistics for one side of a head-to-head comparison.
 */
export class DriverSideStatsEntity {
  @ApiProperty({ description: "The unique identifier of the driver." })
  driverID: number

  @ApiProperty({ description: "The full name of the driver." })
  name: string

  @ApiProperty({ description: "Total number of seasons competed." })
  totalSeasons: number

  @ApiProperty({ description: "Total race wins across career." })
  totalWins: number

  @ApiProperty({ description: "Total podium finishes across career." })
  totalPodiums: number

  @ApiProperty({
    description: "Total championship points scored across career.",
  })
  totalPoints: number

  @ApiProperty({ description: "Number of World Championship titles won." })
  worldChampionships: number

  @ApiProperty({ description: "Number of fastest laps recorded." })
  fastestLapCount: number
}

/**
 * Entity representing a driver's statistics for a single season in a comparison.
 */
export class SeasonStatsEntity {
  @ApiProperty({ description: "Championship finishing position." })
  position: number

  @ApiProperty({ description: "Total points scored that season." })
  points: number

  @ApiProperty({ description: "Total race wins that season." })
  wins: number

  @ApiPropertyOptional({
    description: "The team the driver competed for that season.",
  })
  team: string | null
}

/**
 * Entity representing a head-to-head comparison for a specific season.
 */
export class PerSeasonComparisonEntity {
  @ApiProperty({ description: "The season year." })
  season: number

  @ApiProperty({
    description:
      "Name of the driver who finished higher that season, or 'tied'.",
  })
  winner: string

  @ApiProperty({
    type: () => SeasonStatsEntity,
    description: "Season stats for driver A.",
  })
  driverA: SeasonStatsEntity

  @ApiProperty({
    type: () => SeasonStatsEntity,
    description: "Season stats for driver B.",
  })
  driverB: SeasonStatsEntity
}

/**
 * Entity representing a complete head-to-head comparison between two drivers.
 */
export class DriverHeadToHeadEntity {
  @ApiProperty({
    type: () => DriverSideStatsEntity,
    description: "Career statistics for driver A.",
  })
  driverA: DriverSideStatsEntity

  @ApiProperty({
    type: () => DriverSideStatsEntity,
    description: "Career statistics for driver B.",
  })
  driverB: DriverSideStatsEntity

  @ApiProperty({
    type: "object",
    additionalProperties: { type: "string" },
    description:
      "Keyed advantages showing which driver leads in each statistical category, or 'tied'.",
  })
  advantages: Record<string, string>

  @ApiProperty({
    type: () => [PerSeasonComparisonEntity],
    description: "Season-by-season comparison for shared seasons.",
  })
  perSeasonComparison: PerSeasonComparisonEntity[]
}
