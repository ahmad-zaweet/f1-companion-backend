import { BadRequestException, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { AnalyticsService } from "@/analytics/analytics.service"
import { PrismaService } from "@/common/prisma.service"
import { Prisma } from "@/generated/prisma/client"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"

const testDriver = {
  id: 1,
  name: "Max Verstappen",
  abbreviation: "VER",
  image: null,
  nationalityID: 1,
  countryID: 1,
  birthdate: new Date("1997-09-30"),
  birthplace: "Hasselt, Belgium",
  number: 1,
  grandsPrixEntered: 200,
  worldChampionships: 4,
  podiums: 100,
  highestRaceFinish: { number: 1, times: 60 },
  highestGridPosition: 1,
  careerPoints: new Prisma.Decimal("2700.00"),
}

const testStandings = [
  {
    driverID: 1,
    teamID: 1,
    season: 2023,
    points: new Prisma.Decimal("575.00"),
    wins: 19,
    behind: null,
    position: 1,
  },
  {
    driverID: 1,
    teamID: 1,
    season: 2024,
    points: new Prisma.Decimal("437.00"),
    wins: 9,
    behind: null,
    position: 1,
  },
]

describe("AnalyticsService", () => {
  let service: AnalyticsService
  const mockPrisma = createMockPrisma([
    "driver",
    "driverStandings",
    "raceFastestLap",
    "race",
    "teamStandings",
    "teamDriversLineup",
  ])

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        AnalyticsService,
      ],
    }).compile()

    service = module.get<AnalyticsService>(AnalyticsService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("getDriverCareerSummary", () => {
    it("should return career summary with correct computed metrics", async () => {
      mockPrisma.client.driver.findUnique.mockResolvedValue(testDriver)
      mockPrisma.client.driverStandings.findMany.mockResolvedValue(
        testStandings,
      )
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(20)

      const result = await service.getDriverCareerSummary(1)

      expect(result.driverID).toBe(1)
      expect(result.name).toBe("Max Verstappen")
      expect(result.totalSeasons).toBe(2)
      expect(result.totalWins).toBe(28)
      expect(result.winRate).toBe(Math.round((28 / 200) * 1000) / 1000)
      expect(result.totalPodiums).toBe(100)
      expect(result.podiumRate).toBe(Math.round((100 / 200) * 1000) / 1000)
      expect(result.totalPoints).toBe(1012)
      expect(result.avgPointsPerSeason).toBe(506)
      expect(result.worldChampionships).toBe(4)
      expect(result.fastestLapCount).toBe(20)
      expect(result.championshipPositions).toHaveLength(2)
    })

    it("should compute bestSeason as the season with the lowest championship position", async () => {
      const standings = [
        { ...testStandings[0], season: 2021, position: 1 },
        { ...testStandings[1], season: 2022, position: 2 },
      ]
      mockPrisma.client.driver.findUnique.mockResolvedValue(testDriver)
      mockPrisma.client.driverStandings.findMany.mockResolvedValue(standings)
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(0)

      const result = await service.getDriverCareerSummary(1)

      expect(result.bestSeason?.position).toBe(1)
      expect(result.bestSeason?.season).toBe(2021)
      expect(result.worstSeason?.position).toBe(2)
      expect(result.worstSeason?.season).toBe(2022)
    })

    it("should return null for bestSeason and worstSeason when driver has no standings", async () => {
      mockPrisma.client.driver.findUnique.mockResolvedValue(testDriver)
      mockPrisma.client.driverStandings.findMany.mockResolvedValue([])
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(0)

      const result = await service.getDriverCareerSummary(1)

      expect(result.totalSeasons).toBe(0)
      expect(result.totalWins).toBe(0)
      expect(result.avgPointsPerSeason).toBe(0)
      expect(result.bestSeason).toBeNull()
      expect(result.worstSeason).toBeNull()
    })

    it("should return winRate of 0 when grandsPrixEntered is 0", async () => {
      const rookieDriver = { ...testDriver, grandsPrixEntered: 0, podiums: 0 }
      mockPrisma.client.driver.findUnique.mockResolvedValue(rookieDriver)
      mockPrisma.client.driverStandings.findMany.mockResolvedValue([])
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(0)

      const result = await service.getDriverCareerSummary(1)

      expect(result.winRate).toBe(0)
      expect(result.podiumRate).toBe(0)
    })

    it("should throw NotFoundException when driver does not exist", async () => {
      mockPrisma.client.driver.findUnique.mockResolvedValue(null)

      await expect(service.getDriverCareerSummary(999)).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe("getSeasonSummary", () => {
    const testChampion = {
      driverID: 1,
      teamID: 1,
      season: 2024,
      position: 1,
      points: new Prisma.Decimal("437.00"),
      wins: 9,
      behind: null,
      driver: { id: 1, name: "Max Verstappen" },
    }

    const testSecondPlace = {
      driverID: 2,
      teamID: 2,
      season: 2024,
      position: 2,
      points: new Prisma.Decimal("285.00"),
      wins: 2,
      behind: new Prisma.Decimal("152.00"),
      driver: { id: 2, name: "Lando Norris" },
    }

    const testTeamStanding = {
      teamID: 1,
      season: 2024,
      points: new Prisma.Decimal("860.00"),
      team: { id: 1, name: "Red Bull Racing" },
    }

    it("should return season summary with champion, constructor, and battle data", async () => {
      mockPrisma.client.race.count.mockResolvedValue(24)
      mockPrisma.client.driverStandings.findFirst
        .mockResolvedValueOnce(testChampion)
        .mockResolvedValueOnce(testChampion)
        .mockResolvedValueOnce(testSecondPlace)
      mockPrisma.client.teamStandings.findMany.mockResolvedValue([
        testTeamStanding,
      ])
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(24)

      const result = await service.getSeasonSummary(2024)

      expect(result.season).toBe(2024)
      expect(result.totalRaces).toBe(24)
      expect(result.champion?.name).toBe("Max Verstappen")
      expect(result.champion?.points).toBe(437)
      expect(result.constructorChampion?.name).toBe("Red Bull Racing")
      expect(result.constructorChampion?.points).toBe(860)
      expect(result.mostWins?.wins).toBe(9)
      expect(result.closestBattle?.pointsDifference).toBe(152)
      expect(result.closestBattle?.secondPlace).toBe("Lando Norris")
      expect(result.totalFastestLaps).toBe(24)
    })

    it("should return nulls for all fields when season has no data", async () => {
      mockPrisma.client.race.count.mockResolvedValue(0)
      mockPrisma.client.driverStandings.findFirst.mockResolvedValue(null)
      mockPrisma.client.teamStandings.findMany.mockResolvedValue([])
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(0)

      const result = await service.getSeasonSummary(1900)

      expect(result.totalRaces).toBe(0)
      expect(result.champion).toBeNull()
      expect(result.constructorChampion).toBeNull()
      expect(result.mostWins).toBeNull()
      expect(result.closestBattle).toBeNull()
      expect(result.totalFastestLaps).toBe(0)
    })

    it("should set closestBattle pointsDifference to 0 when behind is null", async () => {
      const secondWithNullBehind = { ...testSecondPlace, behind: null }
      mockPrisma.client.race.count.mockResolvedValue(20)
      mockPrisma.client.driverStandings.findFirst
        .mockResolvedValueOnce(testChampion)
        .mockResolvedValueOnce(testChampion)
        .mockResolvedValueOnce(secondWithNullBehind)
      mockPrisma.client.teamStandings.findMany.mockResolvedValue([])
      mockPrisma.client.raceFastestLap.count.mockResolvedValue(0)

      const result = await service.getSeasonSummary(2024)

      expect(result.closestBattle?.pointsDifference).toBe(0)
    })
  })

  describe("compareDrivers", () => {
    const testDriverB = {
      ...testDriver,
      id: 2,
      name: "Lewis Hamilton",
      number: 44,
      grandsPrixEntered: 350,
      worldChampionships: 7,
      podiums: 197,
      careerPoints: new Prisma.Decimal("4800.00"),
    }

    const standingsA = [
      {
        driverID: 1,
        teamID: 1,
        season: 2023,
        points: new Prisma.Decimal("575.00"),
        wins: 19,
        behind: null,
        position: 1,
      },
    ]

    const standingsB = [
      {
        driverID: 2,
        teamID: 2,
        season: 2023,
        points: new Prisma.Decimal("234.00"),
        wins: 2,
        behind: new Prisma.Decimal("341.00"),
        position: 3,
      },
    ]

    const aggA = {
      _sum: { wins: 19, points: new Prisma.Decimal("575.00") },
      _count: { season: 1 },
    }
    const aggB = {
      _sum: { wins: 2, points: new Prisma.Decimal("234.00") },
      _count: { season: 1 },
    }

    const lineupsA = [
      {
        driverID: 1,
        teamID: 1,
        season: 2023,
        team: { id: 1, name: "Red Bull Racing" },
      },
    ]
    const lineupsB = [
      {
        driverID: 2,
        teamID: 2,
        season: 2023,
        team: { id: 2, name: "Mercedes" },
      },
    ]

    it("should throw BadRequestException when comparing a driver against themselves", async () => {
      await expect(service.compareDrivers(1, 1)).rejects.toThrow(
        BadRequestException,
      )
      expect(mockPrisma.client.driver.findUnique).not.toHaveBeenCalled()
    })

    it("should return head-to-head comparison with per-season data, winner, and team names", async () => {
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(testDriverB)
      mockPrisma.client.driverStandings.aggregate
        .mockResolvedValueOnce(aggA)
        .mockResolvedValueOnce(aggB)
      mockPrisma.client.raceFastestLap.count
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(61)
      mockPrisma.client.driverStandings.findMany
        .mockResolvedValueOnce(standingsA)
        .mockResolvedValueOnce(standingsB)
      mockPrisma.client.teamDriversLineup.findMany
        .mockResolvedValueOnce(lineupsA)
        .mockResolvedValueOnce(lineupsB)

      const result = await service.compareDrivers(1, 2)

      expect(result.driverA.name).toBe("Max Verstappen")
      expect(result.driverB.name).toBe("Lewis Hamilton")
      expect(result.perSeasonComparison).toHaveLength(1)
      expect(result.perSeasonComparison[0].season).toBe(2023)
      expect(result.perSeasonComparison[0].winner).toBe("Max Verstappen")
      expect(result.perSeasonComparison[0].driverA.team).toBe("Red Bull Racing")
      expect(result.perSeasonComparison[0].driverB.team).toBe("Mercedes")
      expect(result.perSeasonComparison[0].driverA.wins).toBe(19)
      expect(result.perSeasonComparison[0].driverB.wins).toBe(2)
    })

    it("should use driver names in advantages instead of positional labels", async () => {
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(testDriverB)
      mockPrisma.client.driverStandings.aggregate
        .mockResolvedValueOnce(aggA)
        .mockResolvedValueOnce(aggB)
      mockPrisma.client.raceFastestLap.count
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(61)
      mockPrisma.client.driverStandings.findMany
        .mockResolvedValueOnce(standingsA)
        .mockResolvedValueOnce(standingsB)
      mockPrisma.client.teamDriversLineup.findMany
        .mockResolvedValueOnce(lineupsA)
        .mockResolvedValueOnce(lineupsB)

      const result = await service.compareDrivers(1, 2)

      expect(result.advantages.totalWins).toBe("Max Verstappen")
      expect(result.advantages.worldChampionships).toBe("Lewis Hamilton")
      expect(result.advantages.totalPodiums).toBe("Lewis Hamilton")
      expect(result.advantages.fastestLaps).toBe("Lewis Hamilton")
      expect(result.advantages.headToHeadSeasons).toBe("Max Verstappen")
    })

    it("should use aggregate for driver summary stats", async () => {
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(testDriverB)
      mockPrisma.client.driverStandings.aggregate
        .mockResolvedValueOnce(aggA)
        .mockResolvedValueOnce(aggB)
      mockPrisma.client.raceFastestLap.count
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(61)
      mockPrisma.client.driverStandings.findMany
        .mockResolvedValueOnce(standingsA)
        .mockResolvedValueOnce(standingsB)
      mockPrisma.client.teamDriversLineup.findMany
        .mockResolvedValueOnce(lineupsA)
        .mockResolvedValueOnce(lineupsB)

      const result = await service.compareDrivers(1, 2)

      expect(result.driverA.totalSeasons).toBe(1)
      expect(result.driverA.totalWins).toBe(19)
      expect(result.driverA.totalPoints).toBe(575)
      expect(result.driverB.totalSeasons).toBe(1)
      expect(result.driverB.totalWins).toBe(2)
      expect(result.driverB.totalPoints).toBe(234)
      expect(mockPrisma.client.driverStandings.aggregate).toHaveBeenCalledTimes(
        2,
      )
    })

    it("should return empty perSeasonComparison when drivers raced in different seasons", async () => {
      const standingsBDifferentSeason = [{ ...standingsB[0], season: 2020 }]
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(testDriverB)
      mockPrisma.client.driverStandings.aggregate
        .mockResolvedValueOnce(aggA)
        .mockResolvedValueOnce(aggB)
      mockPrisma.client.raceFastestLap.count
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(61)
      mockPrisma.client.driverStandings.findMany
        .mockResolvedValueOnce(standingsA)
        .mockResolvedValueOnce(standingsBDifferentSeason)
      mockPrisma.client.teamDriversLineup.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])

      const result = await service.compareDrivers(1, 2)

      expect(result.perSeasonComparison).toHaveLength(0)
      expect(result.advantages.headToHeadSeasons).toBe("tied")
    })

    it("should set winner to tied when both drivers finished in the same position", async () => {
      const tiedStandingsB = [{ ...standingsB[0], season: 2023, position: 1 }]
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(testDriverB)
      mockPrisma.client.driverStandings.aggregate
        .mockResolvedValueOnce(aggA)
        .mockResolvedValueOnce(aggB)
      mockPrisma.client.raceFastestLap.count
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(61)
      mockPrisma.client.driverStandings.findMany
        .mockResolvedValueOnce(standingsA)
        .mockResolvedValueOnce(tiedStandingsB)
      mockPrisma.client.teamDriversLineup.findMany
        .mockResolvedValueOnce(lineupsA)
        .mockResolvedValueOnce(lineupsB)

      const result = await service.compareDrivers(1, 2)

      expect(result.perSeasonComparison[0].winner).toBe("tied")
      expect(result.advantages.headToHeadSeasons).toBe("tied")
    })

    it("should mark advantages as tied when both drivers have equal stats", async () => {
      const equalAgg = {
        _sum: { wins: 19, points: new Prisma.Decimal("575.00") },
        _count: { season: 1 },
      }
      const equalDriver = {
        ...testDriver,
        id: 2,
        worldChampionships: 4,
        podiums: 100,
      }
      const equalStandingsB = [{ ...standingsA[0], driverID: 2 }]
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(equalDriver)
      mockPrisma.client.driverStandings.aggregate
        .mockResolvedValueOnce(equalAgg)
        .mockResolvedValueOnce(equalAgg)
      mockPrisma.client.raceFastestLap.count
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(20)
      mockPrisma.client.driverStandings.findMany
        .mockResolvedValueOnce(standingsA)
        .mockResolvedValueOnce(equalStandingsB)
      mockPrisma.client.teamDriversLineup.findMany
        .mockResolvedValueOnce(lineupsA)
        .mockResolvedValueOnce(lineupsA)

      const result = await service.compareDrivers(1, 2)

      expect(result.advantages.totalWins).toBe("tied")
      expect(result.advantages.worldChampionships).toBe("tied")
      expect(result.advantages.fastestLaps).toBe("tied")
    })

    it("should throw NotFoundException when driverA does not exist", async () => {
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(testDriverB)

      await expect(service.compareDrivers(999, 2)).rejects.toThrow(
        NotFoundException,
      )
    })

    it("should throw NotFoundException when driverB does not exist", async () => {
      mockPrisma.client.driver.findUnique
        .mockResolvedValueOnce(testDriver)
        .mockResolvedValueOnce(null)

      await expect(service.compareDrivers(1, 999)).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
