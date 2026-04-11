import { InternalServerErrorException, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { TeamsService } from "@/teams/teams.service"
import { CreateTeamStandingBodyDto } from "./dto/create-team-standing.body.dto"
import { GetTeamsStandingsQueryDto } from "./dto/get-teams-standings.query.dto"
import { TeamStandingEntity } from "./entities/team-standing.entity"
import { TeamsStandingsController } from "./teams-standings.controller"
import { TeamsStandingsService } from "./teams-standings.service"

describe("TeamsStandingsController", () => {
  let controller: TeamsStandingsController
  const mockTeamsStandingsService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockTeamsService = { findOne: jest.fn() }

  const testStanding = {
    teamID: 1,
    season: 2024,
    points: 380.0,
    team: { id: 1, name: "Mercedes" },
  }
  const testTeam = { id: 1, name: "Mercedes" }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamsStandingsController],
      providers: [
        {
          provide: TeamsStandingsService,
          useValue: mockTeamsStandingsService,
        },
        { provide: TeamsService, useValue: mockTeamsService },
      ],
    }).compile()
    controller = module.get<TeamsStandingsController>(TeamsStandingsController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getTeamsStandings", () => {
    it("should return an array of TeamStandingEntity", async () => {
      mockTeamsStandingsService.findMany.mockResolvedValue([testStanding])
      const result = await controller.getTeamsStandings({
        includeTeam: false,
        points: 0,
      } as GetTeamsStandingsQueryDto)
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(TeamStandingEntity)
    })

    it("should build range filters for season and points", async () => {
      mockTeamsStandingsService.findMany.mockResolvedValue([])
      await controller.getTeamsStandings({
        seasonBefore: 2024,
        seasonAfter: 2020,
        pointsLessThan: 400,
        pointsMoreThan: 300,
        includeTeam: false,
        points: 0,
      } as GetTeamsStandingsQueryDto)
      expect(mockTeamsStandingsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            season: { lt: 2024, gt: 2020 },
            points: { lt: 400, gt: 300 },
          }),
        }),
      )
    })

    it("should build teamName filter with lowercase and nested team.name.contains", async () => {
      mockTeamsStandingsService.findMany.mockResolvedValue([])
      await controller.getTeamsStandings({
        teamName: "Merce",
        includeTeam: false,
        points: 0,
      } as GetTeamsStandingsQueryDto)
      expect(mockTeamsStandingsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { team: { name: { contains: "merce" } } },
        }),
      )
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsStandingsService.findMany.mockRejectedValue(
        new Error("DB error"),
      )
      await expect(
        controller.getTeamsStandings({
          includeTeam: false,
          points: 0,
        } as GetTeamsStandingsQueryDto),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("getTeamStandingInSpecifiedSeason", () => {
    it("should return a TeamStandingEntity when found", async () => {
      mockTeamsStandingsService.findOne.mockResolvedValue(testStanding)
      const result = await controller.getTeamStandingInSpecifiedSeason(
        { teamID: 1, season: 2024 },
        { includeTeam: true, points: 0 } as GetTeamsStandingsQueryDto,
      )
      expect(result).toBeInstanceOf(TeamStandingEntity)
      expect(mockTeamsStandingsService.findOne).toHaveBeenCalledWith({
        where: { teamID_season: { teamID: 1, season: 2024 } },
        include: { team: true },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockTeamsStandingsService.findOne.mockResolvedValue(null)
      await expect(
        controller.getTeamStandingInSpecifiedSeason(
          { teamID: 999, season: 2024 },
          { includeTeam: false, points: 0 } as GetTeamsStandingsQueryDto,
        ),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsStandingsService.findOne.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.getTeamStandingInSpecifiedSeason(
          { teamID: 1, season: 2024 },
          { includeTeam: false, points: 0 } as GetTeamsStandingsQueryDto,
        ),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("createTeamStanding", () => {
    it("should validate team, then create and return a TeamStandingEntity", async () => {
      const createDto: CreateTeamStandingBodyDto = {
        teamID: 1,
        season: 2024,
        points: 380.0,
      }

      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockTeamsStandingsService.create.mockResolvedValue(testStanding)

      const result = await controller.createTeamStanding(createDto)

      expect(result).toBeInstanceOf(TeamStandingEntity)
      expect(mockTeamsService.findOne).toHaveBeenCalledWith({ id: 1 })
      expect(mockTeamsStandingsService.create).toHaveBeenCalledWith({
        team: { connect: { id: 1 } },
        season: 2024,
        points: 380.0,
      })
    })

    it("should throw NotFoundException when team is not found", async () => {
      mockTeamsService.findOne.mockResolvedValue(null)
      const createDto: CreateTeamStandingBodyDto = {
        teamID: 999,
        season: 2024,
        points: 0,
      }

      await expect(controller.createTeamStanding(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockTeamsStandingsService.create).not.toHaveBeenCalled()
    })

    it("should throw InternalServerErrorException when team fetch fails", async () => {
      mockTeamsService.findOne.mockRejectedValue(new Error("DB error"))
      const createDto: CreateTeamStandingBodyDto = {
        teamID: 1,
        season: 2024,
        points: 0,
      }

      await expect(controller.createTeamStanding(createDto)).rejects.toThrow(
        InternalServerErrorException,
      )
    })

    it("should throw InternalServerErrorException when creation fails", async () => {
      mockTeamsService.findOne.mockResolvedValue(testTeam)
      mockTeamsStandingsService.create.mockRejectedValue(new Error("DB error"))
      const createDto: CreateTeamStandingBodyDto = {
        teamID: 1,
        season: 2024,
        points: 0,
      }

      await expect(controller.createTeamStanding(createDto)).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })

  describe("updateTeamStandingInSpecifiedSeason", () => {
    it("should update and return a TeamStandingEntity when found", async () => {
      const updated = { ...testStanding, points: 400.0 }
      mockTeamsStandingsService.update.mockResolvedValue(updated)
      const result = await controller.updateTeamStandingInSpecifiedSeason(
        { teamID: 1, season: 2024 },
        { points: 400.0 },
      )
      expect(result).toBeInstanceOf(TeamStandingEntity)
    })

    it("should throw NotFoundException when not found", async () => {
      mockTeamsStandingsService.update.mockResolvedValue(null)
      await expect(
        controller.updateTeamStandingInSpecifiedSeason(
          { teamID: 999, season: 2024 },
          { points: 0 },
        ),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsStandingsService.update.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.updateTeamStandingInSpecifiedSeason(
          { teamID: 1, season: 2024 },
          { points: 0 },
        ),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("deleteTeamStandingInSpecifiedSeason", () => {
    it("should delete and return a TeamStandingEntity when found", async () => {
      mockTeamsStandingsService.remove.mockResolvedValue(testStanding)
      const result = await controller.deleteTeamStandingInSpecifiedSeason({
        teamID: 1,
        season: 2024,
      })
      expect(result).toBeInstanceOf(TeamStandingEntity)
      expect(mockTeamsStandingsService.remove).toHaveBeenCalledWith({
        teamID_season: { teamID: 1, season: 2024 },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockTeamsStandingsService.remove.mockResolvedValue(null)
      await expect(
        controller.deleteTeamStandingInSpecifiedSeason({
          teamID: 999,
          season: 2024,
        }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockTeamsStandingsService.remove.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.deleteTeamStandingInSpecifiedSeason({
          teamID: 1,
          season: 2024,
        }),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })
})
