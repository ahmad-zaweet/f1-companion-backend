import { Test, TestingModule } from "@nestjs/testing"
import { when } from "jest-when"
import { Prisma } from "@/generated/prisma/client"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"
import { PrismaService } from "../common/prisma.service"
import { DriversStandingsService } from "./drivers-standings.service"

const testDriverStanding = {
  driverID: 1,
  teamID: 1,
  season: 2024,
  points: new Prisma.Decimal(255.0),
  wins: 5,
  behind: new Prisma.Decimal(10.5),
  position: 1,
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

const testDriverStandingsArray = [
  testDriverStanding,
  {
    driverID: 2,
    teamID: 2,
    season: 2024,
    points: new Prisma.Decimal(244.5),
    wins: 4,
    behind: new Prisma.Decimal(21.0),
    position: 2,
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
    points: new Prisma.Decimal(190.0),
    wins: 2,
    behind: new Prisma.Decimal(65.0),
    position: 3,
  },
]

describe("DriversStandingsService", () => {
  let service: DriversStandingsService
  const mockPrisma = createMockPrisma(["driverStandings"])

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        DriversStandingsService,
      ],
    }).compile()

    service = module.get<DriversStandingsService>(DriversStandingsService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("create", () => {
    it("should call driverStandings.create with the provided data and return the created record", async () => {
      const createData: Prisma.DriverStandingsCreateInput = {
        season: 2024,
        wins: 5,
        position: 1,
        points: new Prisma.Decimal(255.0),
        behind: new Prisma.Decimal(10.5),
        driver: { connect: { id: 1 } },
        team: { connect: { id: 1 } },
      }

      when(mockPrisma.client.driverStandings.create)
        .calledWith({ data: createData })
        .mockResolvedValue(testDriverStanding)

      const result = await service.create(createData)

      expect(result).toEqual(testDriverStanding)
      expect(mockPrisma.client.driverStandings.create).toHaveBeenCalledWith({
        data: createData,
      })
    })
  })

  describe("findMany", () => {
    it("should call driverStandings.findMany with the provided params and return an array of standings", async () => {
      when(mockPrisma.client.driverStandings.findMany)
        .calledWith({})
        .mockResolvedValue(testDriverStandingsArray)

      const result = await service.findMany({})

      expect(result).toEqual(testDriverStandingsArray)
      expect(mockPrisma.client.driverStandings.findMany).toHaveBeenCalledWith(
        {},
      )
    })

    it("should forward pagination params (skip, take) to findMany", async () => {
      const sliced = testDriverStandingsArray.slice(1, 2)
      when(mockPrisma.client.driverStandings.findMany)
        .calledWith({ skip: 1, take: 1 })
        .mockResolvedValue(sliced)

      const result = await service.findMany({ skip: 1, take: 1 })

      expect(result).toEqual(sliced)
      expect(mockPrisma.client.driverStandings.findMany).toHaveBeenCalledWith({
        skip: 1,
        take: 1,
      })
    })

    it("should forward include params to findMany for eager-loading relations", async () => {
      when(mockPrisma.client.driverStandings.findMany)
        .calledWith({ include: { driver: true, team: true } })
        .mockResolvedValue(testDriverStandingsArray)

      const result = await service.findMany({
        include: { driver: true, team: true },
      })

      expect(result).toEqual(testDriverStandingsArray)
    })
  })

  describe("findOne", () => {
    it("should call driverStandings.findUnique with the given where clause and return the standing", async () => {
      const compositeKey = { driverID_season: { driverID: 1, season: 2024 } }

      when(mockPrisma.client.driverStandings.findUnique)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(testDriverStanding)

      const result = await service.findOne({ where: compositeKey })

      expect(result).toEqual(testDriverStanding)
      expect(mockPrisma.client.driverStandings.findUnique).toHaveBeenCalledWith(
        {
          where: compositeKey,
        },
      )
    })

    it("should return null when no standing matches the given key", async () => {
      const compositeKey = { driverID_season: { driverID: 999, season: 2024 } }

      when(mockPrisma.client.driverStandings.findUnique)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(null)

      const result = await service.findOne({ where: compositeKey })

      expect(result).toBeNull()
    })

    it("should forward include params to findUnique", async () => {
      const compositeKey = { driverID_season: { driverID: 1, season: 2024 } }

      when(mockPrisma.client.driverStandings.findUnique)
        .calledWith({
          where: compositeKey,
          include: { driver: true, team: true },
        })
        .mockResolvedValue(testDriverStanding)

      const result = await service.findOne({
        where: compositeKey,
        include: { driver: true, team: true },
      })

      expect(result).toEqual(testDriverStanding)
    })
  })

  describe("update", () => {
    it("should call driverStandings.update with the provided params and return the updated standing", async () => {
      const updatedStanding = {
        ...testDriverStanding,
        points: new Prisma.Decimal(280.0),
      }
      const compositeKey = { driverID_season: { driverID: 1, season: 2024 } }
      const updateParams = {
        where: compositeKey,
        data: { points: new Prisma.Decimal(280.0) },
      }

      when(mockPrisma.client.driverStandings.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedStanding)

      const result = await service.update(updateParams)

      expect(result).toEqual(updatedStanding)
      expect(mockPrisma.client.driverStandings.update).toHaveBeenCalledWith(
        updateParams,
      )
    })

    it("should return null when the standing to update is not found", async () => {
      const compositeKey = { driverID_season: { driverID: 999, season: 2024 } }
      const updateParams = {
        where: compositeKey,
        data: { points: new Prisma.Decimal(0) },
      }

      when(mockPrisma.client.driverStandings.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.update(updateParams)

      expect(result).toBeNull()
    })
  })

  describe("remove", () => {
    it("should call driverStandings.delete with the given params and return the removed standing", async () => {
      const compositeKey = { driverID_season: { driverID: 1, season: 2024 } }

      when(mockPrisma.client.driverStandings.delete)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(testDriverStanding)

      const result = await service.remove({ where: compositeKey })

      expect(result).toEqual(testDriverStanding)
      expect(mockPrisma.client.driverStandings.delete).toHaveBeenCalledWith({
        where: compositeKey,
      })
    })

    it("should return null when the standing to delete is not found", async () => {
      const compositeKey = { driverID_season: { driverID: 999, season: 2024 } }

      when(mockPrisma.client.driverStandings.delete)
        .calledWith({ where: compositeKey })
        .mockResolvedValue(null)

      const result = await service.remove({ where: compositeKey })

      expect(result).toBeNull()
    })
  })
})
