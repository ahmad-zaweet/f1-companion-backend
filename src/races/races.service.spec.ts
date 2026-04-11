import { Test, TestingModule } from "@nestjs/testing"
import { when } from "jest-when"
import { PrismaService } from "@/common/prisma.service"
import { Prisma, Status } from "@/generated/prisma/client"
import { RacesService } from "@/races/races.service"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"

const testRace = {
  id: 1,
  competitionID: 1,
  circuitID: 1,
  season: 2024,
  type: "RACE",
  laps: { total: 58, completed: 58 },
  distance: new Prisma.Decimal(307.574),
  date: new Date("2024-03-24T05:00:00.000Z"),
  weather: "Sunny",
  status: Status.COMPLETED,
}

const testRacesArray = [
  testRace,
  {
    ...testRace,
    id: 2,
    season: 2024,
    type: "SPRINT",
    date: new Date("2024-04-06T03:00:00.000Z"),
  },
  {
    ...testRace,
    id: 3,
    season: 2023,
    type: "RACE",
    date: new Date("2023-03-05T05:00:00.000Z"),
  },
]

describe("RacesService", () => {
  let service: RacesService
  const mockPrisma = createMockPrisma(["race"])

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        RacesService,
      ],
    }).compile()

    service = module.get<RacesService>(RacesService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("create", () => {
    it("should call race.create with the provided data and return the created race", async () => {
      const createData: Prisma.RaceCreateInput = {
        id: 1,
        status: Status.COMPLETED,
        season: 2024,
        type: "RACE",
        date: new Date("2024-03-24T05:00:00.000Z"),
        competition: { connect: { id: 1 } },
        circuit: { connect: { id: 1 } },
      }

      when(mockPrisma.client.race.create)
        .calledWith({ data: expect.objectContaining(createData) })
        .mockResolvedValue(testRace)

      const result = await service.create(createData)

      expect(result).toEqual(testRace)
    })
  })

  describe("findMany", () => {
    it("should call race.findMany with the provided params and return an array of races", async () => {
      when(mockPrisma.client.race.findMany)
        .calledWith({})
        .mockResolvedValue(testRacesArray)

      const result = await service.findMany({})

      expect(result).toEqual(testRacesArray)
      expect(mockPrisma.client.race.findMany).toHaveBeenCalledWith({})
    })

    it("should forward pagination params (skip, take) to findMany", async () => {
      when(mockPrisma.client.race.findMany)
        .calledWith({ skip: 1, take: 1 })
        .mockResolvedValue(testRacesArray.slice(1, 2))

      const result = await service.findMany({ skip: 1, take: 1 })

      expect(result).toEqual(testRacesArray.slice(1, 2))
      expect(mockPrisma.client.race.findMany).toHaveBeenCalledWith({
        skip: 1,
        take: 1,
      })
    })

    it("should forward include params to findMany for eager-loading relations", async () => {
      const raceWithRelations = {
        ...testRace,
        competition: { id: 1, name: "Australian Grand Prix" },
        circuit: { id: 1, name: "Albert Park Circuit" },
      }

      when(mockPrisma.client.race.findMany)
        .calledWith({ include: { competition: true, circuit: true } })
        .mockResolvedValue([raceWithRelations])

      const result = await service.findMany({
        include: { competition: true, circuit: true },
      })

      expect(result).toEqual([raceWithRelations])
    })

    it("should forward where filtering params to findMany", async () => {
      const filteredRaces = testRacesArray.filter((r) => r.season === 2024)

      when(mockPrisma.client.race.findMany)
        .calledWith({ where: { season: 2024 } })
        .mockResolvedValue(filteredRaces)

      const result = await service.findMany({ where: { season: 2024 } })

      expect(result).toEqual(filteredRaces)
    })
  })

  describe("findOne", () => {
    it("should call race.findUnique with the given where clause and return the race", async () => {
      when(mockPrisma.client.race.findUnique)
        .calledWith({ where: { id: testRace.id } })
        .mockResolvedValue(testRace)

      const result = await service.findOne({ where: { id: testRace.id } })

      expect(result).toEqual(testRace)
      expect(mockPrisma.client.race.findUnique).toHaveBeenCalledWith({
        where: { id: testRace.id },
      })
    })

    it("should return null when no race matches the given ID", async () => {
      when(mockPrisma.client.race.findUnique)
        .calledWith({ where: { id: 999 } })
        .mockResolvedValue(null)

      const result = await service.findOne({ where: { id: 999 } })

      expect(result).toBeNull()
    })

    it("should forward include params to findUnique", async () => {
      const raceWithRelations = {
        ...testRace,
        competition: { id: 1, name: "Australian Grand Prix" },
        circuit: { id: 1, name: "Albert Park Circuit" },
      }

      when(mockPrisma.client.race.findUnique)
        .calledWith({
          where: { id: testRace.id },
          include: { competition: true, circuit: true },
        })
        .mockResolvedValue(raceWithRelations)

      const result = await service.findOne({
        where: { id: testRace.id },
        include: { competition: true, circuit: true },
      })

      expect(result).toEqual(raceWithRelations)
    })
  })

  describe("update", () => {
    it("should call race.update with the provided params and return the updated race", async () => {
      const updatedRace = { ...testRace, status: Status.CANCELLED }
      const updateParams = {
        where: { id: testRace.id },
        data: { status: Status.CANCELLED },
      }

      when(mockPrisma.client.race.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedRace)

      const result = await service.update(updateParams)

      expect(result).toEqual(updatedRace)
      expect(mockPrisma.client.race.update).toHaveBeenCalledWith(updateParams)
    })

    it("should return null when the race to update is not found", async () => {
      const updateParams = {
        where: { id: 999 },
        data: { status: Status.COMPLETED },
      }

      when(mockPrisma.client.race.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.update(updateParams)

      expect(result).toBeNull()
    })
  })

  describe("remove", () => {
    it("should call race.delete with the given where clause and return the deleted race", async () => {
      when(mockPrisma.client.race.delete)
        .calledWith({ where: { id: testRace.id } })
        .mockResolvedValue(testRace)

      const result = await service.remove({ id: testRace.id })

      expect(result).toEqual(testRace)
      expect(mockPrisma.client.race.delete).toHaveBeenCalledWith({
        where: { id: testRace.id },
      })
    })

    it("should return null when the race to delete is not found", async () => {
      when(mockPrisma.client.race.delete)
        .calledWith({ where: { id: 999 } })
        .mockResolvedValue(null)

      const result = await service.remove({ id: 999 })

      expect(result).toBeNull()
    })
  })
})
