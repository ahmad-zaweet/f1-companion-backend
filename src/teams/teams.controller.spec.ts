import { Logger, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { SortOrder } from "@/base-dto/base-get-entities.dto"
import { CreateTeamDto } from "./dto/create-team.dto"
import { GetTeamsDto } from "./dto/get-teams.dto"
import { UpdateTeamDto } from "./dto/update-team.dto"
import { TeamEntity } from "./entities/team.entity"
import { TeamsController } from "./teams.controller"
import { TeamsService } from "./teams.service"

describe("TeamsController", () => {
  let controller: TeamsController
  const mockTeamsService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(1),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockLogger = { log: jest.fn(), error: jest.fn(), warn: jest.fn() }

  const testTeam = {
    id: 1,
    name: "Mercedes-AMG Petronas F1 Team",
    logo: "https://example.com/mercedes.png",
    base: "Brackley, United Kingdom",
    firstTeamEntry: 1970,
    worldChampionships: 8,
    highestRaceFinish: { position: 1, count: 125 },
    polePositions: 128,
    fastestLaps: 85,
    president: "Toto Wolff",
    director: "Toto Wolff",
    technicalManager: "James Allison",
    chassis: "W15",
    engine: "Mercedes",
    tyres: "Pirelli",
  }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamsController],
      providers: [
        { provide: TeamsService, useValue: mockTeamsService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile()
    controller = module.get<TeamsController>(TeamsController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getTeams", () => {
    it("should return an array of TeamEntity when no filters are provided", async () => {
      mockTeamsService.findMany.mockResolvedValue([testTeam])
      const query: GetTeamsDto = {}
      const result = await controller.getTeams(query)
      expect(result.data).toEqual([new TeamEntity(testTeam)])
      expect(mockTeamsService.findMany).toHaveBeenCalledWith({
        skip: undefined,
        take: undefined,
        where: {},
        orderBy: undefined,
      })
    })

    it("should forward range filters for firstTeamEntry to the service", async () => {
      mockTeamsService.findMany.mockResolvedValue([testTeam])
      const query: GetTeamsDto = {
        firstTeamEntryBefore: 1980,
        firstTeamEntryAfter: 1960,
      }
      await controller.getTeams(query)
      expect(mockTeamsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            firstTeamEntry: { lt: 1980, gt: 1960 },
          }),
        }),
      )
    })

    it("should forward sortBy and sortOrder to the service", async () => {
      mockTeamsService.findMany.mockResolvedValue([])
      const query: GetTeamsDto = { sortBy: "name", sortOrder: SortOrder.DESC }
      await controller.getTeams(query)
      expect(mockTeamsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: "desc" },
        }),
      )
    })
  })

  describe("getTeamByID", () => {
    it("should return a TeamEntity when the team exists", async () => {
      mockTeamsService.findOne.mockResolvedValue(testTeam)
      const result = await controller.getTeamByID({ teamID: 1 })
      expect(result).toEqual(new TeamEntity(testTeam))
      expect(mockTeamsService.findOne).toHaveBeenCalledWith({ id: 1 })
    })

    it("should throw NotFoundException when the team does not exist", async () => {
      mockTeamsService.findOne.mockResolvedValue(null)
      await expect(controller.getTeamByID({ teamID: 999 })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe("createTeam", () => {
    it("should create and return a TeamEntity", async () => {
      const createDto: CreateTeamDto = {
        id: 1,
        name: "Mercedes",
        base: "Brackley",
        firstTeamEntry: 1970,
        worldChampionships: 8,
        highestRaceFinish: { position: 1, number: 125 },
        polePositions: 128,
        fastestLaps: 85,
        president: "Toto Wolff",
        director: "Toto Wolff",
        technicalManager: "James Allison",
        chassis: "W15",
        engine: "Mercedes",
        tyres: "Pirelli",
      }
      mockTeamsService.create.mockResolvedValue(testTeam)
      const result = await controller.createTeam(createDto)
      expect(result).toEqual(new TeamEntity(testTeam))
      expect(mockTeamsService.create).toHaveBeenCalledWith(createDto)
    })
  })

  describe("updateTeam", () => {
    it("should update and return a TeamEntity when the team exists", async () => {
      const updatedTeam = { ...testTeam, president: "New President" }
      mockTeamsService.update.mockResolvedValue(updatedTeam)
      const updateDto: UpdateTeamDto = { president: "New President" }
      const result = await controller.updateTeam({ teamID: 1 }, updateDto)
      expect(result).toEqual(new TeamEntity(updatedTeam))
      expect(mockTeamsService.update).toHaveBeenCalledWith({
        data: updateDto,
        where: { id: 1 },
      })
    })

    it("should throw NotFoundException when the team does not exist", async () => {
      mockTeamsService.update.mockResolvedValue(null)
      await expect(
        controller.updateTeam({ teamID: 999 }, { name: "Ghost" }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("deleteTeam", () => {
    it("should delete and return a TeamEntity when the team exists", async () => {
      mockTeamsService.remove.mockResolvedValue(testTeam)
      const result = await controller.deleteTeam({ teamID: 1 })
      expect(result).toEqual(new TeamEntity(testTeam))
      expect(mockTeamsService.remove).toHaveBeenCalledWith({ id: 1 })
    })

    it("should throw NotFoundException when the team does not exist", async () => {
      mockTeamsService.remove.mockResolvedValue(null)
      await expect(controller.deleteTeam({ teamID: 999 })).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
