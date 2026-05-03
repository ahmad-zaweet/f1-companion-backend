import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { PrismaService } from "@/common/prisma.service"

/**
 * Represents a driver's finishing position and statistics for a specific championship season.
 */
export interface ChampionshipPosition {
  /** The F1 season year. */
  season: number
  /** The driver's final position in the championship. */
  position: number
  /** Total points scored by the driver in the season. */
  points: number
  /** Total number of races won by the driver in the season. */
  wins: number
}

/**
 * Represents a driver's statistics for a single season, including their team.
 */
export interface SeasonStats {
  /** The driver's final position in the championship for that season. */
  position: number
  /** Total points scored by the driver in that season. */
  points: number
  /** Total number of races won by the driver in that season. */
  wins: number
  /** The name of the team the driver competed for, or null if not available. */
  team: string | null
}

/**
 * Represents a head-to-head comparison between two drivers for a specific season.
 */
export interface PerSeasonComparison {
  /** The F1 season year. */
  season: number
  /** The name of the driver who finished higher, or 'tied'. */
  winner: string
  /** Statistics for the first driver (Driver A) in this season. */
  driverA: SeasonStats
  /** Statistics for the second driver (Driver B) in this season. */
  driverB: SeasonStats
}

/**
 * Represents a comprehensive career summary for a driver.
 */
export interface DriverCareerSummary {
  /** The unique identifier of the driver. */
  driverID: number
  /** The full name of the driver. */
  name: string
  /** Total number of seasons the driver has competed in. */
  totalSeasons: number
  /** Total number of Grands Prix entered by the driver. */
  grandsPrixEntered: number
  /** Total race wins across the driver's career. */
  totalWins: number
  /** The driver's win rate (wins / entries). */
  winRate: number
  /** Total podium finishes across the driver's career. */
  totalPodiums: number
  /** The driver's podium rate (podiums / entries). */
  podiumRate: number
  /** Total championship points scored across the driver's career. */
  totalPoints: number
  /** Average points scored per season. */
  avgPointsPerSeason: number
  /** Number of World Championship titles won. */
  worldChampionships: number
  /** Details of the driver's best championship season. */
  bestSeason: ChampionshipPosition | null
  /** Details of the driver's worst championship season. */
  worstSeason: ChampionshipPosition | null
  /** A list of championship positions for every season competed. */
  championshipPositions: ChampionshipPosition[]
  /** Total number of fastest laps recorded by the driver. */
  fastestLapCount: number
}

/**
 * Represents a high-level summary of an F1 season.
 */
export interface SeasonSummary {
  /** The F1 season year. */
  season: number
  /** Total number of races held in the season. */
  totalRaces: number
  /** Details of the drivers' champion for the season. */
  champion: { driverID: number; name: string; points: number } | null
  /** Details of the constructors' champion for the season. */
  constructorChampion: { teamID: number; name: string; points: number } | null
  /** Details of the driver with the most race wins in the season. */
  mostWins: { driverID: number; name: string; wins: number } | null
  /** Details of the closest championship battle in the season. */
  closestBattle: { pointsDifference: number; secondPlace: string } | null
  /** Total number of fastest laps recorded in the season. */
  totalFastestLaps: number
}

/**
 * Represents summary career statistics for one side of a head-to-head comparison.
 */
export interface DriverSideStats {
  /** The unique identifier of the driver. */
  driverID: number
  /** The full name of the driver. */
  name: string
  /** Total number of seasons the driver has competed in. */
  totalSeasons: number
  /** Total race wins across the driver's career. */
  totalWins: number
  /** Total podium finishes across the driver's career. */
  totalPodiums: number
  /** Total championship points scored across the driver's career. */
  totalPoints: number
  /** Number of World Championship titles won. */
  worldChampionships: number
  /** Total number of fastest laps recorded by the driver. */
  fastestLapCount: number
}

/**
 * Represents a complete head-to-head comparison between two drivers.
 */
export interface DriverHeadToHead {
  /** Career statistics for the first driver (Driver A). */
  driverA: DriverSideStats
  /** Career statistics for the second driver (Driver B). */
  driverB: DriverSideStats
  /** A record of statistical categories and which driver has the advantage in each. */
  advantages: Record<string, string>
  /** A season-by-season comparison for all seasons where both drivers competed. */
  perSeasonComparison: PerSeasonComparison[]
}

/**
 * Converts a value with a toString method (like Prisma.Decimal) to a number.
 *
 * @param {any} value The value to convert.
 *
 * @returns {number} The numeric representation of the value, or 0 if null/undefined.
 */
function toNumber(value: { toString(): string } | null | undefined): number {
  return value ? Number(value) : 0
}

@Injectable()
/**
 * Service class for performing complex analytics and data aggregations.
 *
 * @description
 * This service provides the business logic for calculating driver career summaries,
 * season overviews, and head-to-head comparisons using data from the Prisma database.
 */
export class AnalyticsService {
  /**
   * Constructs a new instance of the AnalyticsService class.
   *
   * @param {PrismaService} prismaService The PrismaService instance for database access.
   */
  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Calculates a comprehensive career summary for a specific driver.
   *
   * @description
   * This method aggregates data from the driver's table and their season standings to compute
   * metrics such as win rate, podium rate, and average points. It also identifies their
   * best and worst seasons based on championship position.
   *
   * @param {number} driverID The unique identifier of the driver.
   *
   * @returns {Promise<DriverCareerSummary>} A promise that resolves to the driver's career summary.
   *
   * @throws {NotFoundException} If no driver is found with the specified ID.
   */
  async getDriverCareerSummary(driverID: number): Promise<DriverCareerSummary> {
    const driver = await this.prismaService.client.driver.findUnique({
      where: { id: driverID },
    })
    if (!driver) {
      throw new NotFoundException(`No driver found with ID ${driverID}.`)
    }

    const [standings, fastestLapCount] = await Promise.all([
      this.prismaService.client.driverStandings.findMany({
        where: { driverID },
        orderBy: { season: "asc" },
      }),
      this.prismaService.client.raceFastestLap.count({ where: { driverID } }),
    ])

    const totalSeasons = standings.length
    const totalWins = standings.reduce((sum, s) => sum + s.wins, 0)
    const totalPoints = standings.reduce(
      (sum, s) => sum + toNumber(s.points),
      0,
    )
    const gpe = driver.grandsPrixEntered
    const winRate = gpe > 0 ? Math.round((totalWins / gpe) * 1000) / 1000 : 0
    const podiumRate =
      gpe > 0 ? Math.round((driver.podiums / gpe) * 1000) / 1000 : 0
    const avgPointsPerSeason =
      totalSeasons > 0
        ? Math.round((totalPoints / totalSeasons) * 100) / 100
        : 0

    const sorted = [...standings].sort((a, b) => a.position - b.position)
    const toPosition = (
      s: (typeof standings)[number],
    ): ChampionshipPosition => ({
      season: s.season,
      position: s.position,
      points: toNumber(s.points),
      wins: s.wins,
    })

    const bestSeason = sorted[0] ? toPosition(sorted[0]) : null
    const worstSeason =
      sorted.length > 0 ? toPosition(sorted[sorted.length - 1]) : null

    return {
      driverID: driver.id,
      name: driver.name,
      totalSeasons,
      grandsPrixEntered: gpe,
      totalWins,
      winRate,
      totalPodiums: driver.podiums,
      podiumRate,
      totalPoints: Math.round(totalPoints * 100) / 100,
      avgPointsPerSeason,
      worldChampionships: driver.worldChampionships,
      bestSeason,
      worstSeason,
      championshipPositions: standings.map(toPosition),
      fastestLapCount,
    }
  }

  /**
   * Generates a high-level summary of a specific F1 season.
   *
   * @description
   * This method retrieves data across several tables to identify the season's champions,
   * the driver with the most wins, and the points gap between the top two drivers.
   *
   * @param {number} season The F1 season year.
   *
   * @returns {Promise<SeasonSummary>} A promise that resolves to the season summary.
   */
  async getSeasonSummary(season: number): Promise<SeasonSummary> {
    const [
      totalRaces,
      champion,
      constructorStandings,
      mostWinsStanding,
      secondPlace,
      totalFastestLaps,
    ] = await Promise.all([
      this.prismaService.client.race.count({
        where: { season, type: "RACE" },
      }),
      this.prismaService.client.driverStandings.findFirst({
        where: { season, position: 1 },
        include: { driver: true },
      }),
      this.prismaService.client.teamStandings.findMany({
        where: { season },
        include: { team: true },
        orderBy: { points: "desc" },
        take: 1,
      }),
      this.prismaService.client.driverStandings.findFirst({
        where: { season },
        orderBy: { wins: "desc" },
        include: { driver: true },
      }),
      this.prismaService.client.driverStandings.findFirst({
        where: { season, position: 2 },
        include: { driver: true },
      }),
      this.prismaService.client.raceFastestLap.count({
        where: { race: { season } },
      }),
    ])

    return {
      season,
      totalRaces,
      champion: champion
        ? {
            driverID: champion.driver.id,
            name: champion.driver.name,
            points: toNumber(champion.points),
          }
        : null,
      constructorChampion: constructorStandings[0]
        ? {
            teamID: constructorStandings[0].team.id,
            name: constructorStandings[0].team.name,
            points: toNumber(constructorStandings[0].points),
          }
        : null,
      mostWins: mostWinsStanding
        ? {
            driverID: mostWinsStanding.driver.id,
            name: mostWinsStanding.driver.name,
            wins: mostWinsStanding.wins,
          }
        : null,
      closestBattle: secondPlace
        ? {
            pointsDifference: toNumber(secondPlace.behind),
            secondPlace: secondPlace.driver.name,
          }
        : null,
      totalFastestLaps,
    }
  }

  /**
   * Performs a detailed head-to-head comparison between two drivers.
   *
   * @description
   * This method compares two drivers across their entire careers and specifically in shared seasons.
   * It calculates aggregate totals for wins, podiums, and points, and determines which driver
   * holds the advantage in several statistical categories.
   *
   * @param {number} driverAId The unique identifier of the first driver.
   * @param {number} driverBId The unique identifier of the second driver.
   *
   * @returns {Promise<DriverHeadToHead>} A promise that resolves to the comparison results.
   *
   * @throws {BadRequestException} If the two driver IDs provided are identical.
   * @throws {NotFoundException} If either driver is not found.
   */
  async compareDrivers(
    driverAId: number,
    driverBId: number,
  ): Promise<DriverHeadToHead> {
    if (driverAId === driverBId) {
      throw new BadRequestException(
        "Cannot compare a driver against themselves.",
      )
    }

    const [driverA, driverB] = await Promise.all([
      this.prismaService.client.driver.findUnique({ where: { id: driverAId } }),
      this.prismaService.client.driver.findUnique({ where: { id: driverBId } }),
    ])

    if (!driverA) {
      throw new NotFoundException(`No driver found with ID ${driverAId}.`)
    }
    if (!driverB) {
      throw new NotFoundException(`No driver found with ID ${driverBId}.`)
    }

    const [aggA, aggB, fastestLapsA, fastestLapsB, standingsA, standingsB] =
      await Promise.all([
        this.prismaService.client.driverStandings.aggregate({
          where: { driverID: driverAId },
          _sum: { wins: true, points: true },
          _count: { season: true },
        }),
        this.prismaService.client.driverStandings.aggregate({
          where: { driverID: driverBId },
          _sum: { wins: true, points: true },
          _count: { season: true },
        }),
        this.prismaService.client.raceFastestLap.count({
          where: { driverID: driverAId },
        }),
        this.prismaService.client.raceFastestLap.count({
          where: { driverID: driverBId },
        }),
        this.prismaService.client.driverStandings.findMany({
          where: { driverID: driverAId },
          orderBy: { season: "asc" },
        }),
        this.prismaService.client.driverStandings.findMany({
          where: { driverID: driverBId },
          orderBy: { season: "asc" },
        }),
      ])

    const seasonsA = new Set(standingsA.map((s) => s.season))
    const sharedSeasons = standingsB
      .filter((s) => seasonsA.has(s.season))
      .map((s) => s.season)
      .sort((a, b) => a - b)

    const [lineupsA, lineupsB] = await Promise.all([
      this.prismaService.client.teamDriversLineup.findMany({
        where: { driverID: driverAId, season: { in: sharedSeasons } },
        include: { team: true },
      }),
      this.prismaService.client.teamDriversLineup.findMany({
        where: { driverID: driverBId, season: { in: sharedSeasons } },
        include: { team: true },
      }),
    ])

    const perSeasonComparison: PerSeasonComparison[] = sharedSeasons
      .map((season) => {
        const sA = standingsA.find((s) => s.season === season)
        const sB = standingsB.find((s) => s.season === season)
        if (!sA || !sB) return null
        const teamA =
          lineupsA.find((l) => l.season === season)?.team.name ?? null
        const teamB =
          lineupsB.find((l) => l.season === season)?.team.name ?? null

        const winner =
          sA.position < sB.position
            ? driverA.name
            : sA.position > sB.position
              ? driverB.name
              : "tied"

        return {
          season,
          winner,
          driverA: {
            position: sA.position,
            points: toNumber(sA.points),
            wins: sA.wins,
            team: teamA,
          },
          driverB: {
            position: sB.position,
            points: toNumber(sB.points),
            wins: sB.wins,
            team: teamB,
          },
        }
      })
      .filter((x): x is PerSeasonComparison => x !== null)

    const totalWinsA = aggA._sum.wins ?? 0
    const totalWinsB = aggB._sum.wins ?? 0
    const totalPointsA = toNumber(aggA._sum.points)
    const totalPointsB = toNumber(aggB._sum.points)

    const namedAdvantage = (
      a: number,
      b: number,
      higherIsBetter = true,
    ): string => {
      if (a === b) return "tied"
      if (higherIsBetter) return a > b ? driverA.name : driverB.name
      return a < b ? driverA.name : driverB.name
    }

    const h2hWinsA = perSeasonComparison.filter(
      (s) => s.winner === driverA.name,
    ).length
    const h2hWinsB = perSeasonComparison.filter(
      (s) => s.winner === driverB.name,
    ).length

    return {
      driverA: {
        driverID: driverA.id,
        name: driverA.name,
        totalSeasons: aggA._count.season,
        totalWins: totalWinsA,
        totalPodiums: driverA.podiums,
        totalPoints: Math.round(totalPointsA * 100) / 100,
        worldChampionships: driverA.worldChampionships,
        fastestLapCount: fastestLapsA,
      },
      driverB: {
        driverID: driverB.id,
        name: driverB.name,
        totalSeasons: aggB._count.season,
        totalWins: totalWinsB,
        totalPodiums: driverB.podiums,
        totalPoints: Math.round(totalPointsB * 100) / 100,
        worldChampionships: driverB.worldChampionships,
        fastestLapCount: fastestLapsB,
      },
      advantages: {
        totalWins: namedAdvantage(totalWinsA, totalWinsB),
        totalPodiums: namedAdvantage(driverA.podiums, driverB.podiums),
        totalPoints: namedAdvantage(totalPointsA, totalPointsB),
        worldChampionships: namedAdvantage(
          driverA.worldChampionships,
          driverB.worldChampionships,
        ),
        fastestLaps: namedAdvantage(fastestLapsA, fastestLapsB),
        headToHeadSeasons: namedAdvantage(h2hWinsA, h2hWinsB),
      },
      perSeasonComparison,
    }
  }
}
