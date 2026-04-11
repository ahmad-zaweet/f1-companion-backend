import { Test, TestingModule } from "@nestjs/testing"
import { when } from "jest-when"
import { PrismaService } from "@/common/prisma.service"
import { Prisma } from "@/generated/prisma/client"
import { TeamsDriversLineupsService } from "@/teams-drivers-lineups/teams-drivers-lineups.service"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"

const testLineup = {
  driverID: 1,
  teamID: 1,
  season: 2024,
  driver: {
    id: 1,
    name: "Lewis Hamilton",
    abbreviation: "HAM",
  },
  team: {
    id: 1,
    name: "Mercedes-AMG Petronas F1 Team",
  },
}

const testLineupsArray = [
  testLineup,
  {
    driverID: 2,
    teamID: 2,
    season: 2024,
    driver: {
      id: 2,
      name: "Max Verstappen",
      abbreviation: "VER",
    },
    team: {
      id: 2,
      name: "Red Bull Racing",
    },
  },
  {
    driverID: 3,
    teamID: 3,
    season: 2024,
    driver: {
      id: 3,
      name: "Charles Leclerc",
      abbreviation: "LEC",
    },
    team: {
      id: 3,
      name: "Scuderia Ferrari",
    },
  },
]

describe("TeamsDriversLineupsService", () => {
  let service: TeamsDriversLineupsService
  const mockPrisma = createMockPrisma(["teamDriversLineup"])

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        TeamsDriversLineupsService,
      ],
    }).compile()

    service = module.get<TeamsDriversLineupsService>(TeamsDriversLineupsService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("create", () => {
    it("should call teamDriversLineup.create with the provided data and return the created record", async () => {
      const createData: Prisma.TeamDriversLineupCreateInput = {
        season: 2024,
        driver: { connect: { id: 1 } },
        team: { connect: { id: 1 } },
      }

      when(mockPrisma.client.teamDriversLineup.create)
        .calledWith({
          data: expect.objectContaining({
            season: 2024,
          }),
        })
        .mockResolvedValue(testLineup)

      const result = await service.create(createData)

      expect(result).toEqual(testLineup)
    })
  })

  describe("findMany", () => {
    it("should call teamDriversLineup.findMany with the provided params and return an array of lineups", async () => {
      when(mockPrisma.client.teamDriversLineup.findMany)
        .calledWith({})
        .mockResolvedValue(testLineupsArray)

      const result = await service.findMany({})

      expect(result).toEqual(testLineupsArray)
      expect(mockPrisma.client.teamDriversLineup.findMany).toHaveBeenCalledWith(
        {},
      )
    })

    it("should forward pagination params (skip, take) to findMany", async () => {
      const sliced = testLineupsArray.slice(1, 2)
      when(mockPrisma.client.teamDriversLineup.findMany)
        .calledWith({ skip: 1, take: 1 })
        .mockResolvedValue(sliced)

      const result = await service.findMany({ skip: 1, take: 1 })

      expect(result).toEqual(sliced)
      expect(mockPrisma.client.teamDriversLineup.findMany).toHaveBeenCalledWith(
        {
          skip: 1,
          take: 1,
        },
      )
    })

    it("should forward include params to findMany for eager-loading relations", async () => {
      when(mockPrisma.client.teamDriversLineup.findMany)
        .calledWith({ include: { driver: true, team: true } })
        .mockResolvedValue(testLineupsArray)

      const result = await service.findMany({
        include: { driver: true, team: true },
      })

      expect(result).toEqual(testLineupsArray)
    })
  })

  describe("findOne", () => {
    it("should call teamDriversLineup.findUnique with the given where clause and return the lineup", async () => {
      const compositeKey = {
        driverID_teamID_season: { driverID: 1, teamID: 1, season: 2024 },
      }

      when(mockPrisma.client.teamDriversLineup.findUnique)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(testLineup)

      const result = await service.findOne({ where: compositeKey })

      expect(result).toEqual(testLineup)
      expect(
        mockPrisma.client.teamDriversLineup.findUnique,
      ).toHaveBeenCalledWith({ where: compositeKey })
    })

    it("should return null when no lineup matches the given key", async () => {
      const compositeKey = {
        driverID_teamID_season: { driverID: 999, teamID: 999, season: 2024 },
      }

      when(mockPrisma.client.teamDriversLineup.findUnique)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(null)

      const result = await service.findOne({ where: compositeKey })

      expect(result).toBeNull()
    })

    it("should forward include params to findUnique", async () => {
      const compositeKey = {
        driverID_teamID_season: { driverID: 1, teamID: 1, season: 2024 },
      }

      when(mockPrisma.client.teamDriversLineup.findUnique)
        .calledWith({
          where: compositeKey,
          include: { driver: true, team: true },
        })
        .mockResolvedValue(testLineup)

      const result = await service.findOne({
        where: compositeKey,
        include: { driver: true, team: true },
      })

      expect(result).toEqual(testLineup)
    })
  })

  describe("update", () => {
    it("should call teamDriversLineup.update with the provided params and return the updated lineup", async () => {
      const updatedLineup = {
        ...testLineup,
        season: 2025,
      }
      const compositeKey = {
        driverID_teamID_season: { driverID: 1, teamID: 1, season: 2024 },
      }
      const updateParams = {
        where: compositeKey,
        data: { season: 2025 },
      }

      when(mockPrisma.client.teamDriversLineup.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedLineup)

      const result = await service.update(updateParams)

      expect(result).toEqual(updatedLineup)
      expect(mockPrisma.client.teamDriversLineup.update).toHaveBeenCalledWith(
        updateParams,
      )
    })

    it("should return null when the lineup to update is not found", async () => {
      const compositeKey = {
        driverID_teamID_season: { driverID: 999, teamID: 999, season: 2024 },
      }
      const updateParams = {
        where: compositeKey,
        data: { season: 2025 },
      }

      when(mockPrisma.client.teamDriversLineup.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.update(updateParams)

      expect(result).toBeNull()
    })
  })

  describe("remove", () => {
    it("should call teamDriversLineup.delete with the given where clause and return the removed lineup", async () => {
      const compositeKey = {
        driverID_teamID_season: { driverID: 1, teamID: 1, season: 2024 },
      }

      when(mockPrisma.client.teamDriversLineup.delete)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(testLineup)

      const result = await service.remove(compositeKey)

      expect(result).toEqual(testLineup)
      expect(mockPrisma.client.teamDriversLineup.delete).toHaveBeenCalledWith({
        where: compositeKey,
      })
    })

    it("should return null when the lineup to delete is not found", async () => {
      const compositeKey = {
        driverID_teamID_season: { driverID: 999, teamID: 999, season: 2024 },
      }

      when(mockPrisma.client.teamDriversLineup.delete)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(null)

      const result = await service.remove(compositeKey)

      expect(result).toBeNull()
    })
  })
})
