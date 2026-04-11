import { Test, TestingModule } from "@nestjs/testing"
import { when } from "jest-when"
import { PrismaService } from "@/common/prisma.service"
import { Prisma } from "@/generated/prisma/client"
import { TeamsStandingsService } from "@/teams-standings/teams-standings.service"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"

const testTeamStanding = {
  teamID: 1,
  season: 2024,
  points: new Prisma.Decimal(380.0),
  team: {
    id: 1,
    name: "Mercedes-AMG Petronas F1 Team",
  },
}

const testTeamStandingsArray = [
  testTeamStanding,
  {
    teamID: 2,
    season: 2024,
    points: new Prisma.Decimal(365.5),
    team: {
      id: 2,
      name: "Red Bull Racing",
    },
  },
  {
    teamID: 3,
    season: 2024,
    points: new Prisma.Decimal(290.0),
    team: {
      id: 3,
      name: "Scuderia Ferrari",
    },
  },
]

describe("TeamsStandingsService", () => {
  let service: TeamsStandingsService
  const mockPrisma = createMockPrisma(["teamStandings"])

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        TeamsStandingsService,
      ],
    }).compile()

    service = module.get<TeamsStandingsService>(TeamsStandingsService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("create", () => {
    it("should call teamStandings.create with the provided data and return the created record", async () => {
      const createData: Prisma.TeamStandingsCreateInput = {
        season: 2024,
        points: new Prisma.Decimal(380.0),
        team: { connect: { id: 1 } },
      }

      when(mockPrisma.client.teamStandings.create)
        .calledWith({
          data: expect.objectContaining({
            season: 2024,
            points: new Prisma.Decimal(380.0),
          }),
        })
        .mockResolvedValue(testTeamStanding)

      const result = await service.create(createData)

      expect(result).toEqual(testTeamStanding)
    })
  })

  describe("findMany", () => {
    it("should call teamStandings.findMany with the provided params and return an array of standings", async () => {
      when(mockPrisma.client.teamStandings.findMany)
        .calledWith({})
        .mockResolvedValue(testTeamStandingsArray)

      const result = await service.findMany({})

      expect(result).toEqual(testTeamStandingsArray)
      expect(mockPrisma.client.teamStandings.findMany).toHaveBeenCalledWith({})
    })

    it("should forward pagination params (skip, take) to findMany", async () => {
      const sliced = testTeamStandingsArray.slice(1, 2)
      when(mockPrisma.client.teamStandings.findMany)
        .calledWith({ skip: 1, take: 1 })
        .mockResolvedValue(sliced)

      const result = await service.findMany({ skip: 1, take: 1 })

      expect(result).toEqual(sliced)
      expect(mockPrisma.client.teamStandings.findMany).toHaveBeenCalledWith({
        skip: 1,
        take: 1,
      })
    })

    it("should forward include params to findMany for eager-loading relations", async () => {
      when(mockPrisma.client.teamStandings.findMany)
        .calledWith({ include: { team: true } })
        .mockResolvedValue(testTeamStandingsArray)

      const result = await service.findMany({ include: { team: true } })

      expect(result).toEqual(testTeamStandingsArray)
    })
  })

  describe("findOne", () => {
    it("should call teamStandings.findUnique with the given where clause and return the standing", async () => {
      const compositeKey = { teamID_season: { teamID: 1, season: 2024 } }

      when(mockPrisma.client.teamStandings.findUnique)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(testTeamStanding)

      const result = await service.findOne({ where: compositeKey })

      expect(result).toEqual(testTeamStanding)
      expect(mockPrisma.client.teamStandings.findUnique).toHaveBeenCalledWith({
        where: compositeKey,
      })
    })

    it("should return null when no standing matches the given key", async () => {
      const compositeKey = { teamID_season: { teamID: 999, season: 2024 } }

      when(mockPrisma.client.teamStandings.findUnique)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(null)

      const result = await service.findOne({ where: compositeKey })

      expect(result).toBeNull()
    })

    it("should forward include params to findUnique", async () => {
      const compositeKey = { teamID_season: { teamID: 1, season: 2024 } }

      when(mockPrisma.client.teamStandings.findUnique)
        .calledWith({
          where: compositeKey,
          include: { team: true },
        })
        .mockResolvedValue(testTeamStanding)

      const result = await service.findOne({
        where: compositeKey,
        include: { team: true },
      })

      expect(result).toEqual(testTeamStanding)
    })
  })

  describe("update", () => {
    it("should call teamStandings.update with the provided params and return the updated standing", async () => {
      const updatedStanding = {
        ...testTeamStanding,
        points: new Prisma.Decimal(400.0),
      }
      const compositeKey = { teamID_season: { teamID: 1, season: 2024 } }
      const updateParams = {
        where: compositeKey,
        data: { points: new Prisma.Decimal(400.0) },
      }

      when(mockPrisma.client.teamStandings.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedStanding)

      const result = await service.update(updateParams)

      expect(result).toEqual(updatedStanding)
      expect(mockPrisma.client.teamStandings.update).toHaveBeenCalledWith(
        updateParams,
      )
    })

    it("should return null when the standing to update is not found", async () => {
      const compositeKey = { teamID_season: { teamID: 999, season: 2024 } }
      const updateParams = {
        where: compositeKey,
        data: { points: new Prisma.Decimal(0) },
      }

      when(mockPrisma.client.teamStandings.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.update(updateParams)

      expect(result).toBeNull()
    })
  })

  describe("remove", () => {
    it("should call teamStandings.delete with the given where clause and return the removed standing", async () => {
      const compositeKey = { teamID_season: { teamID: 1, season: 2024 } }

      when(mockPrisma.client.teamStandings.delete)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(testTeamStanding)

      const result = await service.remove(compositeKey)

      expect(result).toEqual(testTeamStanding)
      expect(mockPrisma.client.teamStandings.delete).toHaveBeenCalledWith({
        where: compositeKey,
      })
    })

    it("should return null when the standing to delete is not found", async () => {
      const compositeKey = { teamID_season: { teamID: 999, season: 2024 } }

      when(mockPrisma.client.teamStandings.delete)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(null)

      const result = await service.remove(compositeKey)

      expect(result).toBeNull()
    })
  })
})
