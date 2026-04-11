import { Logger } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { when } from "jest-when"
import { PrismaService } from "@/common/prisma.service"
import { Prisma } from "@/generated/prisma/client"
import { TeamsService } from "@/teams/teams.service"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"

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

describe("TeamsService", () => {
  let service: TeamsService
  const mockPrisma = createMockPrisma(["team"])
  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    verbose: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        { provide: Logger, useValue: mockLogger },
        TeamsService,
      ],
    }).compile()

    service = module.get<TeamsService>(TeamsService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("create", () => {
    it("should call team.create with the provided data and return the created team", async () => {
      const createData: Prisma.TeamCreateInput = {
        id: 1,
        name: "Mercedes-AMG Petronas F1 Team",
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

      when(mockPrisma.client.team.create)
        .calledWith({ data: createData })
        .mockResolvedValue(testTeam)

      const result = await service.create(createData)

      expect(result).toEqual(testTeam)
      expect(mockPrisma.client.team.create).toHaveBeenCalledWith({
        data: createData,
      })
    })

    it("should log team creation success", async () => {
      when(mockPrisma.client.team.create)
        .calledWith(expect.anything())
        .mockResolvedValue(testTeam)

      await service.create({
        id: 1,
        name: testTeam.name,
        base: testTeam.base,
        firstTeamEntry: testTeam.firstTeamEntry,
        worldChampionships: testTeam.worldChampionships,
        highestRaceFinish: testTeam.highestRaceFinish,
        polePositions: testTeam.polePositions,
        fastestLaps: testTeam.fastestLaps,
        president: testTeam.president,
        director: testTeam.director,
        technicalManager: testTeam.technicalManager,
        chassis: testTeam.chassis,
        engine: testTeam.engine,
        tyres: testTeam.tyres,
      })

      expect(mockLogger.log).toHaveBeenCalledWith(
        `Creating a new team with name: ${testTeam.name}`,
        "TeamsService",
      )
      expect(mockLogger.log).toHaveBeenCalledWith(
        `Team created successfully: ${testTeam.name}.`,
        "TeamsService",
      )
    })

    it("should re-throw PrismaClientKnownRequestError with code P2002 (unique constraint violation)", async () => {
      const createData: Prisma.TeamCreateInput = {
        id: 99,
        name: "Duplicate Team",
        base: "Somewhere",
        firstTeamEntry: 2024,
        worldChampionships: 0,
        highestRaceFinish: { position: 1, count: 0 },
        polePositions: 0,
        fastestLaps: 0,
        president: "Nobody",
        director: "Nobody",
        technicalManager: "Nobody",
        chassis: "TBD",
        engine: "TBD",
        tyres: "Pirelli",
      }

      const uniqueConstraintError = new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed on the fields: (`name`)",
        { code: "P2002", clientVersion: "0.0.0" },
      )

      mockPrisma.client.team.create.mockRejectedValue(uniqueConstraintError)

      await expect(service.create(createData)).rejects.toBe(
        uniqueConstraintError,
      )
      expect(mockLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "Cannot create team due to a unique constraint violation",
        ),
        "TeamsService",
      )
    })

    it("should re-throw unknown errors and log the failure", async () => {
      const createData: Prisma.TeamCreateInput = {
        id: 98,
        name: "Error Team",
        base: "Nowhere",
        firstTeamEntry: 2024,
        worldChampionships: 0,
        highestRaceFinish: { position: 1, count: 0 },
        polePositions: 0,
        fastestLaps: 0,
        president: "Nobody",
        director: "Nobody",
        technicalManager: "Nobody",
        chassis: "TBD",
        engine: "TBD",
        tyres: "Pirelli",
      }

      const unknownError = new Error("Database connection lost")
      mockPrisma.client.team.create.mockRejectedValue(unknownError)

      await expect(service.create(createData)).rejects.toBe(unknownError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An unknown error occurred in creating the team with the provided data.",
        "TeamsService",
      )
    })
  })

  describe("findMany", () => {
    const teamsArray = [
      testTeam,
      {
        ...testTeam,
        id: 2,
        name: "Red Bull Racing",
        base: "Milton Keynes, United Kingdom",
      },
    ]

    it("should call team.findMany with the provided params and return an array of teams", async () => {
      when(mockPrisma.client.team.findMany)
        .calledWith({})
        .mockResolvedValue(teamsArray)

      const result = await service.findMany({})

      expect(result).toEqual(teamsArray)
      expect(mockPrisma.client.team.findMany).toHaveBeenCalledWith({})
    })

    it("should forward pagination params (skip, take) to findMany", async () => {
      when(mockPrisma.client.team.findMany)
        .calledWith({ skip: 1, take: 1 })
        .mockResolvedValue(teamsArray.slice(1))

      const result = await service.findMany({ skip: 1, take: 1 })

      expect(result).toEqual(teamsArray.slice(1))
    })

    it("should re-throw errors and log the failure", async () => {
      const dbError = new Error("Database timeout")
      mockPrisma.client.team.findMany.mockRejectedValue(dbError)

      await expect(service.findMany({})).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred in fetching multiple teams with the provided filters.",
        "TeamsService",
      )
    })
  })

  describe("findOne", () => {
    it("should call team.findUnique with the given where clause and return the team", async () => {
      when(mockPrisma.client.team.findUnique)
        .calledWith({ where: { id: testTeam.id } })
        .mockResolvedValue(testTeam)

      const result = await service.findOne({ id: testTeam.id })

      expect(result).toEqual(testTeam)
      expect(mockPrisma.client.team.findUnique).toHaveBeenCalledWith({
        where: { id: testTeam.id },
      })
    })

    it("should return null when no team matches the given ID", async () => {
      when(mockPrisma.client.team.findUnique)
        .calledWith({ where: { id: 999 } })
        .mockResolvedValue(null)

      const result = await service.findOne({ id: 999 })

      expect(result).toBeNull()
    })

    it("should re-throw errors and log the failure", async () => {
      const dbError = new Error("Database timeout")
      mockPrisma.client.team.findUnique.mockRejectedValue(dbError)

      await expect(service.findOne({ id: testTeam.id })).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred when fetching a single team based on the unique constraints.",
        "TeamsService",
      )
    })
  })

  describe("update", () => {
    it("should call team.update with the provided params and return the updated team", async () => {
      const updatedTeam = { ...testTeam, president: "New President" }
      const updateParams = {
        where: { id: testTeam.id },
        data: { president: "New President" },
      }

      when(mockPrisma.client.team.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedTeam)

      const result = await service.update(updateParams)

      expect(result).toEqual(updatedTeam)
      expect(mockPrisma.client.team.update).toHaveBeenCalledWith(updateParams)
    })

    it("should return null when the team to update is not found", async () => {
      const updateParams = {
        where: { id: 999 },
        data: { name: "Ghost Team" },
      }

      when(mockPrisma.client.team.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.update(updateParams)

      expect(result).toBeNull()
    })

    it("should re-throw errors and log the failure", async () => {
      const updateParams = {
        where: { id: testTeam.id },
        data: { name: "Error Team" },
      }
      const dbError = new Error("Update failed")
      mockPrisma.client.team.update.mockRejectedValue(dbError)

      await expect(service.update(updateParams)).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred when attempting to update the specified team.",
      )
    })
  })

  describe("remove", () => {
    it("should call team.delete with the given where clause and return the deleted team", async () => {
      when(mockPrisma.client.team.delete)
        .calledWith({ where: { id: testTeam.id } })
        .mockResolvedValue(testTeam)

      const result = await service.remove({ id: testTeam.id })

      expect(result).toEqual(testTeam)
      expect(mockPrisma.client.team.delete).toHaveBeenCalledWith({
        where: { id: testTeam.id },
      })
    })

    it("should return null when the team to delete is not found", async () => {
      when(mockPrisma.client.team.delete)
        .calledWith({ where: { id: 999 } })
        .mockResolvedValue(null)

      const result = await service.remove({ id: 999 })

      expect(result).toBeNull()
    })
  })
})
