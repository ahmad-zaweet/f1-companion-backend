import {
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { DriversService } from "../drivers/drivers.service"
import { TeamsService } from "../teams/teams.service"
import { DriversStandingsController } from "./drivers-standings.controller"
import { DriversStandingsService } from "./drivers-standings.service"
import { CreateDriversStandingDto } from "./dto/create-drivers-standing.dto"
import { DriversStandingEntity } from "./entities/drivers-standing.entity"

describe("DriversStandingsController", () => {
  let controller: DriversStandingsController
  const mockDriversStandingsService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockDriversService = { findOne: jest.fn() }
  const mockTeamsService = { findOne: jest.fn() }
  const mockLogger = { log: jest.fn(), error: jest.fn(), warn: jest.fn() }

  const testStanding = {
    driverID: 1,
    teamID: 1,
    season: 2024,
    points: 255.0,
    wins: 5,
    behind: 10.5,
    position: 1,
  }
  const testDriver = { id: 1, name: "Lewis Hamilton" }
  const testTeam = { id: 1, name: "Mercedes" }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DriversStandingsController],
      providers: [
        {
          provide: DriversStandingsService,
          useValue: mockDriversStandingsService,
        },
        { provide: DriversService, useValue: mockDriversService },
        { provide: TeamsService, useValue: mockTeamsService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile()
    controller = module.get<DriversStandingsController>(
      DriversStandingsController,
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("create", () => {
    it("should validate driver and team, then create and return a DriversStandingEntity", async () => {
      const createDto = {
        driverID: 1,
        teamID: 1,
        season: 2024,
        points: 255.0,
        wins: 5,
        position: 1,
        behind: undefined,
      } as CreateDriversStandingDto

      mockDriversService.findOne.mockResolvedValue(testDriver)
      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockDriversStandingsService.create.mockResolvedValue(testStanding)

      const result = await controller.create(createDto)

      expect(result).toBeInstanceOf(DriversStandingEntity)
      expect(mockDriversService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockTeamsService.findOne).toHaveBeenCalledWith({ id: 1 })
      expect(mockDriversStandingsService.create).toHaveBeenCalled()
    })

    it("should throw NotFoundException when driver is not found", async () => {
      mockDriversService.findOne.mockResolvedValue(null)
      const createDto = {
        driverID: 999,
        teamID: 1,
        season: 2024,
        points: 0,
        wins: 0,
        position: 1,
        behind: undefined,
      } as CreateDriversStandingDto

      await expect(controller.create(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockDriversStandingsService.create).not.toHaveBeenCalled()
    })

    it("should throw NotFoundException when team is not found", async () => {
      mockDriversService.findOne.mockResolvedValue(testDriver)
      mockTeamsService.findOne.mockResolvedValue(null)
      const createDto = {
        driverID: 1,
        teamID: 999,
        season: 2024,
        points: 0,
        wins: 0,
        position: 1,
        behind: undefined,
      } as CreateDriversStandingDto

      await expect(controller.create(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockDriversStandingsService.create).not.toHaveBeenCalled()
    })

    it("should throw InternalServerErrorException when driver fetch fails", async () => {
      mockDriversService.findOne.mockRejectedValue(new Error("DB error"))
      const createDto = {
        driverID: 1,
        teamID: 1,
        season: 2024,
        points: 0,
        wins: 0,
        position: 1,
        behind: undefined,
      } as CreateDriversStandingDto

      await expect(controller.create(createDto)).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })

  describe("getDriversStandings", () => {
    it("should return an array of DriversStandingEntity", async () => {
      mockDriversStandingsService.findMany.mockResolvedValue([testStanding])
      const result = await controller.getDriversStandings({})
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(DriversStandingEntity)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockDriversStandingsService.findMany.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(controller.getDriversStandings({})).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })

  describe("getDriverStandingBySeasonAndDriverID", () => {
    it("should return a DriversStandingEntity when found", async () => {
      mockDriversStandingsService.findOne.mockResolvedValue(testStanding)
      const result = await controller.getDriverStandingBySeasonAndDriverID(
        { driverID: 1, season: 2024 },
        {},
      )
      expect(result).toBeInstanceOf(DriversStandingEntity)
      expect(mockDriversStandingsService.findOne).toHaveBeenCalledWith({
        where: { driverID_season: { driverID: 1, season: 2024 } },
        include: { driver: undefined, team: undefined },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockDriversStandingsService.findOne.mockResolvedValue(null)
      await expect(
        controller.getDriverStandingBySeasonAndDriverID(
          { driverID: 999, season: 2024 },
          {},
        ),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockDriversStandingsService.findOne.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.getDriverStandingBySeasonAndDriverID(
          { driverID: 1, season: 2024 },
          {},
        ),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("update", () => {
    it("should update and return a DriversStandingEntity when found", async () => {
      const updated = { ...testStanding, points: 280.0 }
      mockDriversStandingsService.update.mockResolvedValue(updated)
      const result = await controller.update(
        { driverID: 1, season: 2024 },
        { points: 280.0 },
      )
      expect(result).toBeInstanceOf(DriversStandingEntity)
    })

    it("should throw NotFoundException when not found", async () => {
      mockDriversStandingsService.update.mockResolvedValue(null)
      await expect(
        controller.update({ driverID: 999, season: 2024 }, { points: 0 }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockDriversStandingsService.update.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.update({ driverID: 1, season: 2024 }, { points: 0 }),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("remove", () => {
    it("should delete and return a DriversStandingEntity when found", async () => {
      mockDriversStandingsService.remove.mockResolvedValue(testStanding)
      const result = await controller.remove({
        driverID: 1,
        season: 2024,
      })
      expect(result).toBeInstanceOf(DriversStandingEntity)
      expect(mockDriversStandingsService.remove).toHaveBeenCalledWith({
        where: { driverID_season: { driverID: 1, season: 2024 } },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockDriversStandingsService.remove.mockResolvedValue(null)
      await expect(
        controller.remove({ driverID: 999, season: 2024 }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockDriversStandingsService.remove.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.remove({ driverID: 1, season: 2024 }),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })
})
