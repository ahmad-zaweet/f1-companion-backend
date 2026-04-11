import { InternalServerErrorException, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { DriversService } from "../drivers/drivers.service"
import { TeamsService } from "../teams/teams.service"
import { CreateTeamsDriversLineupBodyDto } from "./dto/create-teams-drivers-lineup.body.dto"
import { GetTeamDriverInSpecificSeasonQueryDto } from "./dto/get-team-driver-in-specific-season.query.dto"
import { GetTeamsDriversLineupQueryDto } from "./dto/get-teams-drivers-lineup.query.dto"
import { TeamDriversLineupEntity } from "./entities/team-drivers-lineup.entity"
import { TeamsDriversLineupsController } from "./teams-drivers-lineups.controller"
import { TeamsDriversLineupsService } from "./teams-drivers-lineups.service"

describe("TeamsDriversLineupsController", () => {
  let controller: TeamsDriversLineupsController
  const mockTeamsDriversLineupsService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockTeamsService = { findOne: jest.fn() }
  const mockDriversService = { findOne: jest.fn() }

  const testLineup = {
    driverID: 1,
    teamID: 1,
    season: 2024,
    driver: { id: 1, name: "Lewis Hamilton" },
    team: { id: 1, name: "Mercedes" },
  }
  const testTeam = { id: 1, name: "Mercedes" }
  const testDriver = { id: 1, name: "Lewis Hamilton" }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamsDriversLineupsController],
      providers: [
        {
          provide: TeamsDriversLineupsService,
          useValue: mockTeamsDriversLineupsService,
        },
        { provide: TeamsService, useValue: mockTeamsService },
        { provide: DriversService, useValue: mockDriversService },
      ],
    }).compile()
    controller = module.get<TeamsDriversLineupsController>(
      TeamsDriversLineupsController,
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getTeamsDriversLineups", () => {
    it("should return an array of TeamDriversLineupEntity", async () => {
      mockTeamsDriversLineupsService.findMany.mockResolvedValue([testLineup])
      const result = await controller.getTeamsDriversLineups({
        includeDriver: false,
        includeTeam: false,
      } as GetTeamsDriversLineupQueryDto)
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(TeamDriversLineupEntity)
    })

    it("should forward include flags for driver and team", async () => {
      mockTeamsDriversLineupsService.findMany.mockResolvedValue([])
      await controller.getTeamsDriversLineups({
        includeDriver: true,
        includeTeam: true,
      })
      expect(mockTeamsDriversLineupsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: { driver: true, team: true },
        }),
      )
    })

    it("should build range filters for season", async () => {
      mockTeamsDriversLineupsService.findMany.mockResolvedValue([])
      await controller.getTeamsDriversLineups({
        seasonBefore: 2024,
        seasonAfter: 2020,
        includeDriver: false,
        includeTeam: false,
      } as GetTeamsDriversLineupQueryDto)
      expect(mockTeamsDriversLineupsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            season: { lt: 2024, gt: 2020 },
          }),
        }),
      )
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsDriversLineupsService.findMany.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.getTeamsDriversLineups({
          includeDriver: false,
          includeTeam: false,
        } as GetTeamsDriversLineupQueryDto),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("getTeamDriverInSpecificSeason", () => {
    it("should return a TeamDriversLineupEntity when found", async () => {
      mockTeamsDriversLineupsService.findOne.mockResolvedValue(testLineup)
      const result = await controller.getTeamDriverInSpecificSeason(
        { season: 2024, teamID: 1, driverID: 1 },
        { includeDriver: true, includeTeam: true },
      )
      expect(result).toBeInstanceOf(TeamDriversLineupEntity)
      expect(mockTeamsDriversLineupsService.findOne).toHaveBeenCalledWith({
        where: {
          driverID_teamID_season: { driverID: 1, teamID: 1, season: 2024 },
        },
        include: { team: true, driver: true },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockTeamsDriversLineupsService.findOne.mockResolvedValue(null)
      await expect(
        controller.getTeamDriverInSpecificSeason(
          { season: 2024, teamID: 999, driverID: 999 },
          {
            includeDriver: false,
            includeTeam: false,
          } as GetTeamDriverInSpecificSeasonQueryDto,
        ),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsDriversLineupsService.findOne.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.getTeamDriverInSpecificSeason(
          { season: 2024, teamID: 1, driverID: 1 },
          {
            includeDriver: false,
            includeTeam: false,
          } as GetTeamDriverInSpecificSeasonQueryDto,
        ),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("createTeamDriverInSpecificSeason", () => {
    it("should validate team and driver, then create and return a TeamDriversLineupEntity", async () => {
      const createDto: CreateTeamsDriversLineupBodyDto = {
        teamID: 1,
        driverID: 1,
        season: 2024,
      }

      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockDriversService.findOne.mockResolvedValue(testDriver)
      mockTeamsDriversLineupsService.create.mockResolvedValue(testLineup)

      const result =
        await controller.createTeamDriverInSpecificSeason(createDto)

      expect(result).toBeInstanceOf(TeamDriversLineupEntity)
      expect(mockTeamsService.findOne).toHaveBeenCalledWith({ id: 1 })
      expect(mockDriversService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockTeamsDriversLineupsService.create).toHaveBeenCalledWith({
        team: { connect: { id: 1 } },
        driver: { connect: { id: 1 } },
        season: 2024,
      })
    })

    it("should throw NotFoundException when team is not found", async () => {
      mockTeamsService.findOne.mockResolvedValue(null)
      const createDto: CreateTeamsDriversLineupBodyDto = {
        teamID: 999,
        driverID: 1,
        season: 2024,
      }

      await expect(
        controller.createTeamDriverInSpecificSeason(createDto),
      ).rejects.toThrow(NotFoundException)
      expect(mockTeamsDriversLineupsService.create).not.toHaveBeenCalled()
    })

    it("should throw NotFoundException when driver is not found", async () => {
      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockDriversService.findOne.mockResolvedValue(null)
      const createDto: CreateTeamsDriversLineupBodyDto = {
        teamID: 1,
        driverID: 999,
        season: 2024,
      }

      await expect(
        controller.createTeamDriverInSpecificSeason(createDto),
      ).rejects.toThrow(NotFoundException)
      expect(mockTeamsDriversLineupsService.create).not.toHaveBeenCalled()
    })

    it("should throw InternalServerErrorException when team fetch fails", async () => {
      mockTeamsService.findOne.mockRejectedValue(new Error("DB error"))
      const createDto: CreateTeamsDriversLineupBodyDto = {
        teamID: 1,
        driverID: 1,
        season: 2024,
      }

      await expect(
        controller.createTeamDriverInSpecificSeason(createDto),
      ).rejects.toThrow(InternalServerErrorException)
    })

    it("should throw InternalServerErrorException when driver fetch fails", async () => {
      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockDriversService.findOne.mockRejectedValue(new Error("DB error"))
      const createDto: CreateTeamsDriversLineupBodyDto = {
        teamID: 1,
        driverID: 1,
        season: 2024,
      }

      await expect(
        controller.createTeamDriverInSpecificSeason(createDto),
      ).rejects.toThrow(InternalServerErrorException)
    })

    it("should throw InternalServerErrorException when creation fails", async () => {
      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockDriversService.findOne.mockResolvedValue(testDriver)
      mockTeamsDriversLineupsService.create.mockRejectedValue(
        new Error("DB error"),
      )
      const createDto: CreateTeamsDriversLineupBodyDto = {
        teamID: 1,
        driverID: 1,
        season: 2024,
      }

      await expect(
        controller.createTeamDriverInSpecificSeason(createDto),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("updateTeamDriverInSpecificSeason", () => {
    it("should update and return a TeamDriversLineupEntity when found", async () => {
      const updated = { ...testLineup, season: 2025 }
      mockTeamsDriversLineupsService.update.mockResolvedValue(updated)
      const result = await controller.updateTeamDriverInSpecificSeason(
        { season: 2024, teamID: 1, driverID: 1 },
        { season: 2025 },
      )
      expect(result).toBeInstanceOf(TeamDriversLineupEntity)
    })

    it("should throw NotFoundException when not found", async () => {
      mockTeamsDriversLineupsService.update.mockResolvedValue(null)
      await expect(
        controller.updateTeamDriverInSpecificSeason(
          { season: 2024, teamID: 999, driverID: 999 },
          { season: 2025 },
        ),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsDriversLineupsService.update.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.updateTeamDriverInSpecificSeason(
          { season: 2024, teamID: 1, driverID: 1 },
          { season: 2025 },
        ),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("deleteTeamDriverInSpecificSeason", () => {
    it("should delete and return a TeamDriversLineupEntity when found", async () => {
      mockTeamsDriversLineupsService.remove.mockResolvedValue(testLineup)
      const result = await controller.deleteTeamDriverInSpecificSeason({
        season: 2024,
        teamID: 1,
        driverID: 1,
      })
      expect(result).toBeInstanceOf(TeamDriversLineupEntity)
      expect(mockTeamsDriversLineupsService.remove).toHaveBeenCalledWith({
        driverID_teamID_season: { driverID: 1, teamID: 1, season: 2024 },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockTeamsDriversLineupsService.remove.mockResolvedValue(null)
      await expect(
        controller.deleteTeamDriverInSpecificSeason({
          season: 2024,
          teamID: 999,
          driverID: 999,
        }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsDriversLineupsService.remove.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.deleteTeamDriverInSpecificSeason({
          season: 2024,
          teamID: 1,
          driverID: 1,
        }),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })
})
