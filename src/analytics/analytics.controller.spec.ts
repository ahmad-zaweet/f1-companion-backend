import { BadRequestException, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { AnalyticsController } from "@/analytics/analytics.controller"
import {
  AnalyticsService,
  type DriverCareerSummary,
  type DriverHeadToHead,
  type SeasonSummary,
} from "@/analytics/analytics.service"

describe("AnalyticsController", () => {
  let controller: AnalyticsController

  const mockAnalyticsService = {
    getDriverCareerSummary: jest.fn(),
    getSeasonSummary: jest.fn(),
    compareDrivers: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnalyticsController],
      providers: [
        { provide: AnalyticsService, useValue: mockAnalyticsService },
      ],
    }).compile()

    controller = module.get<AnalyticsController>(AnalyticsController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getDriverCareerSummary", () => {
    it("should call service with driverID and return the result", async () => {
      const summary: Partial<DriverCareerSummary> = {
        driverID: 1,
        name: "Max Verstappen",
        totalWins: 60,
        winRate: 0.3,
      }
      mockAnalyticsService.getDriverCareerSummary.mockResolvedValue(summary)

      const result = await controller.getDriverCareerSummary({ driverID: 1 })

      expect(result).toEqual(summary)
      expect(mockAnalyticsService.getDriverCareerSummary).toHaveBeenCalledWith(
        1,
      )
    })

    it("should propagate NotFoundException from service when driver not found", async () => {
      mockAnalyticsService.getDriverCareerSummary.mockRejectedValue(
        new NotFoundException("No driver found with ID 999."),
      )

      await expect(
        controller.getDriverCareerSummary({ driverID: 999 }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("getSeasonSummary", () => {
    it("should call service with season and return the result", async () => {
      const summary: Partial<SeasonSummary> = {
        season: 2024,
        totalRaces: 24,
        champion: { driverID: 1, name: "Max Verstappen", points: 437 },
      }
      mockAnalyticsService.getSeasonSummary.mockResolvedValue(summary)

      const result = await controller.getSeasonSummary({ season: 2024 })

      expect(result).toEqual(summary)
      expect(mockAnalyticsService.getSeasonSummary).toHaveBeenCalledWith(2024)
    })

    it("should return empty-data summary for a season with no records", async () => {
      const emptySummary: SeasonSummary = {
        season: 1900,
        totalRaces: 0,
        champion: null,
        constructorChampion: null,
        mostWins: null,
        closestBattle: null,
        totalFastestLaps: 0,
      }
      mockAnalyticsService.getSeasonSummary.mockResolvedValue(emptySummary)

      const result = await controller.getSeasonSummary({ season: 1900 })

      expect(result.champion).toBeNull()
      expect(result.totalRaces).toBe(0)
    })
  })

  describe("compareDrivers", () => {
    it("should call service with both driver IDs and return comparison", async () => {
      const comparison: Partial<DriverHeadToHead> = {
        perSeasonComparison: [
          {
            season: 2023,
            winner: "Max Verstappen",
            driverA: {
              position: 1,
              points: 575,
              wins: 19,
              team: "Red Bull Racing",
            },
            driverB: { position: 3, points: 234, wins: 2, team: "Mercedes" },
          },
        ],
        advantages: { totalWins: "Max Verstappen" },
      }
      mockAnalyticsService.compareDrivers.mockResolvedValue(comparison)

      const result = await controller.compareDrivers({ driverA: 1, driverB: 2 })

      expect(result).toEqual(comparison)
      expect(mockAnalyticsService.compareDrivers).toHaveBeenCalledWith(1, 2)
    })

    it("should propagate BadRequestException when same driver ID is used for both", async () => {
      mockAnalyticsService.compareDrivers.mockRejectedValue(
        new BadRequestException("Cannot compare a driver against themselves."),
      )

      await expect(
        controller.compareDrivers({ driverA: 1, driverB: 1 }),
      ).rejects.toThrow(BadRequestException)
    })

    it("should propagate NotFoundException when driverA is not found", async () => {
      mockAnalyticsService.compareDrivers.mockRejectedValue(
        new NotFoundException("No driver found with ID 999."),
      )

      await expect(
        controller.compareDrivers({ driverA: 999, driverB: 1 }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should propagate NotFoundException when driverB is not found", async () => {
      mockAnalyticsService.compareDrivers.mockRejectedValue(
        new NotFoundException("No driver found with ID 999."),
      )

      await expect(
        controller.compareDrivers({ driverA: 1, driverB: 999 }),
      ).rejects.toThrow(NotFoundException)
    })
  })
})
