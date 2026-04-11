import { Test, TestingModule } from "@nestjs/testing"
import { when } from "jest-when"
import { PrismaService } from "@/common/prisma.service"
import { DriversService } from "@/drivers/drivers.service"
import { Prisma } from "@/generated/prisma/client"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"

const testDriver = {
  id: 1,
  name: "Lewis Hamilton",
  abbreviation: "HAM",
  image: "https://example.com/hamilton.png",
  nationalityID: 1,
  countryID: 1,
  birthdate: new Date("1985-01-07"),
  birthplace: "Stevenage, England",
  number: 44,
  grandsPrixEntered: 300,
  worldChampionships: 7,
  podiums: 197,
  highestRaceFinish: { position: 1, count: 103 },
  highestGridPosition: 1,
  careerPoints: 4405.5,
}

const testDriverWithRelations = {
  ...testDriver,
  nationality: { id: 1, name: "British", countryID: 1 },
  country: { id: 1, name: "England", code: "ENG" },
}

const testDriversArray = [
  testDriver,
  {
    id: 2,
    name: "Max Verstappen",
    abbreviation: "VER",
    image: "https://example.com/verstappen.png",
    nationalityID: 2,
    countryID: 2,
    birthdate: new Date("1997-09-30"),
    birthplace: "Hasselt, Belgium",
    number: 1,
    grandsPrixEntered: 180,
    worldChampionships: 3,
    podiums: 100,
    highestRaceFinish: { position: 1, count: 54 },
    highestGridPosition: 1,
    careerPoints: 2586.5,
  },
]

describe("DriversService", () => {
  let service: DriversService
  const mockPrisma = createMockPrisma(["driver"])

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        DriversService,
      ],
    }).compile()

    service = module.get<DriversService>(DriversService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("create", () => {
    it("should call driver.create with the provided data and return the created driver", async () => {
      const createData: Prisma.DriverCreateInput = {
        id: 1,
        name: "Lewis Hamilton",
        abbreviation: "HAM",
        number: 44,
        birthdate: new Date("1985-01-07"),
        birthplace: "Stevenage, England",
        grandsPrixEntered: 300,
        worldChampionships: 7,
        podiums: 197,
        highestRaceFinish: { position: 1, count: 103 },
        highestGridPosition: 1,
        careerPoints: new Prisma.Decimal(4405.5),
        nationality: { connect: { id: 1 } },
        country: { connect: { id: 1 } },
      }

      when(mockPrisma.client.driver.create)
        .calledWith({ data: createData })
        .mockResolvedValue(testDriver)

      const result = await service.create(createData)

      expect(result).toEqual(testDriver)
      expect(mockPrisma.client.driver.create).toHaveBeenCalledWith({
        data: createData,
      })
    })
  })

  describe("findMany", () => {
    it("should call driver.findMany with the provided params and return an array of drivers", async () => {
      when(mockPrisma.client.driver.findMany)
        .calledWith({})
        .mockResolvedValue(testDriversArray)

      const result = await service.findMany({})

      expect(result).toEqual(testDriversArray)
      expect(mockPrisma.client.driver.findMany).toHaveBeenCalledWith({})
    })

    it("should forward pagination params (skip, take) to findMany", async () => {
      const slicedDrivers = testDriversArray.slice(1)
      when(mockPrisma.client.driver.findMany)
        .calledWith({ skip: 1, take: 1 })
        .mockResolvedValue(slicedDrivers)

      const result = await service.findMany({ skip: 1, take: 1 })

      expect(result).toEqual(slicedDrivers)
      expect(mockPrisma.client.driver.findMany).toHaveBeenCalledWith({
        skip: 1,
        take: 1,
      })
    })

    it("should forward include params to findMany for eager-loading relations", async () => {
      when(mockPrisma.client.driver.findMany)
        .calledWith({ include: { nationality: true, country: true } })
        .mockResolvedValue([testDriverWithRelations])

      const result = await service.findMany({
        include: { nationality: true, country: true },
      })

      expect(result).toEqual([testDriverWithRelations])
      expect(mockPrisma.client.driver.findMany).toHaveBeenCalledWith({
        include: { nationality: true, country: true },
      })
    })
  })

  describe("findOne", () => {
    it("should call driver.findUnique with the given where clause and return the driver", async () => {
      when(mockPrisma.client.driver.findUnique)
        .calledWith({ where: { id: testDriver.id } })
        .mockResolvedValue(testDriver)

      const result = await service.findOne({ where: { id: testDriver.id } })

      expect(result).toEqual(testDriver)
      expect(mockPrisma.client.driver.findUnique).toHaveBeenCalledWith({
        where: { id: testDriver.id },
      })
    })

    it("should return null when no driver matches the given ID", async () => {
      when(mockPrisma.client.driver.findUnique)
        .calledWith({ where: { id: 999 } })
        .mockResolvedValue(null)

      const result = await service.findOne({ where: { id: 999 } })

      expect(result).toBeNull()
    })

    it("should forward include params to findUnique", async () => {
      when(mockPrisma.client.driver.findUnique)
        .calledWith({
          where: { id: testDriver.id },
          include: { nationality: true, country: true },
        })
        .mockResolvedValue(testDriverWithRelations)

      const result = await service.findOne({
        where: { id: testDriver.id },
        include: { nationality: true, country: true },
      })

      expect(result).toEqual(testDriverWithRelations)
    })
  })

  describe("update", () => {
    it("should call driver.update with the provided params and return the updated driver", async () => {
      const updatedDriver = { ...testDriver, name: "Lewis M. Hamilton" }
      const updateParams = {
        where: { id: testDriver.id },
        data: { name: "Lewis M. Hamilton" },
      }

      when(mockPrisma.client.driver.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedDriver)

      const result = await service.update(updateParams)

      expect(result).toEqual(updatedDriver)
      expect(mockPrisma.client.driver.update).toHaveBeenCalledWith(updateParams)
    })

    it("should return null when the driver to update is not found", async () => {
      const updateParams = {
        where: { id: 999 },
        data: { name: "Unknown" },
      }

      when(mockPrisma.client.driver.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.update(updateParams)

      expect(result).toBeNull()
    })
  })

  describe("remove", () => {
    it("should call driver.delete with the given where clause and return the deleted driver", async () => {
      when(mockPrisma.client.driver.delete)
        .calledWith({ where: { id: testDriver.id } })
        .mockResolvedValue(testDriver)

      const result = await service.remove({ id: testDriver.id })

      expect(result).toEqual(testDriver)
      expect(mockPrisma.client.driver.delete).toHaveBeenCalledWith({
        where: { id: testDriver.id },
      })
    })

    it("should return null when the driver to delete is not found", async () => {
      when(mockPrisma.client.driver.delete)
        .calledWith({ where: { id: 999 } })
        .mockResolvedValue(null)

      const result = await service.remove({ id: 999 })

      expect(result).toBeNull()
    })
  })
})
