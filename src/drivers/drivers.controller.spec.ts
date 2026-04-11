import { NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"
import { PrismaService } from "../common/prisma.service"
import { DriversController } from "./drivers.controller"
import { DriversService } from "./drivers.service"
import { CreateDriverDto } from "./dto/create-driver.dto"
import { GetDriversDto } from "./dto/get-drivers.dto"
import { DriverEntity } from "./entities/driver.entity"

describe("DriversController", () => {
  let controller: DriversController
  const mockDriversService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(1),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockPrisma = createMockPrisma(["country", "nationality"])

  const testDriver = {
    id: 1,
    name: "Lewis Hamilton",
    abbreviation: "HAM",
    image: "https://example.com/ham.png",
    nationalityID: 1,
    countryID: 1,
    birthdate: new Date("1985-01-07"),
    birthplace: "Stevenage",
    number: 44,
    grandsPrixEntered: 300,
    worldChampionships: 7,
    podiums: 197,
    highestRaceFinish: { position: 1, number: 103 },
    highestGridPosition: 1,
    careerPoints: 4405.5,
  }

  const testCountry = { id: 1, name: "England", code: "ENG" }
  const testNationality = { id: 1, name: "British", countryID: 1 }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DriversController],
      providers: [
        { provide: DriversService, useValue: mockDriversService },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile()
    controller = module.get<DriversController>(DriversController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("createDriver", () => {
    it("should validate country and nationality, then create and return a DriverEntity", async () => {
      const createDto = {
        id: 1,
        name: "Lewis Hamilton",
        abbreviation: "HAM",
        image: null,
        nationalityID: 1,
        countryID: 1,
        birthdate: new Date("1985-01-07"),
        birthplace: "Stevenage",
        number: 44,
        grandsPrixEntered: 300,
        worldChampionships: 7,
        podiums: 197,
        highestRaceFinish: { position: 1, number: 103 },
        highestGridPosition: 1,
        careerPoints: 4405.5,
      } as CreateDriverDto

      mockPrisma.client.country.findUnique.mockResolvedValue(testCountry)
      mockPrisma.client.nationality.findUnique.mockResolvedValue(
        testNationality,
      )
      mockDriversService.create.mockResolvedValue(testDriver)

      const result = await controller.createDriver(createDto)

      expect(result).toBeInstanceOf(DriverEntity)
      expect(mockPrisma.client.country.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockPrisma.client.nationality.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockDriversService.create).toHaveBeenCalled()
    })

    it("should throw NotFoundException when country is not found", async () => {
      const createDto = {
        id: 1,
        name: "Test",
        abbreviation: "T",
        image: null,
        nationalityID: 1,
        countryID: 999,
        birthdate: new Date("1990-01-01"),
        birthplace: "Somewhere",
        number: 1,
        grandsPrixEntered: 0,
        worldChampionships: 0,
        podiums: 0,
        highestRaceFinish: { position: 1, number: 0 },
        highestGridPosition: 1,
        careerPoints: 0,
      } as CreateDriverDto

      mockPrisma.client.country.findUnique.mockResolvedValue(null)

      await expect(controller.createDriver(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockDriversService.create).not.toHaveBeenCalled()
    })

    it("should throw NotFoundException when nationality is not found", async () => {
      const createDto = {
        id: 1,
        name: "Test",
        abbreviation: "T",
        image: null,
        nationalityID: 999,
        countryID: 1,
        birthdate: new Date("1990-01-01"),
        birthplace: "Somewhere",
        number: 1,
        grandsPrixEntered: 0,
        worldChampionships: 0,
        podiums: 0,
        highestRaceFinish: { position: 1, number: 0 },
        highestGridPosition: 1,
        careerPoints: 0,
      } as CreateDriverDto

      mockPrisma.client.country.findUnique.mockResolvedValue(testCountry)
      mockPrisma.client.nationality.findUnique.mockResolvedValue(null)

      await expect(controller.createDriver(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockDriversService.create).not.toHaveBeenCalled()
    })
  })

  describe("getDrivers", () => {
    it("should return an array of DriverEntity", async () => {
      mockDriversService.findMany.mockResolvedValue([testDriver])
      const query: GetDriversDto = {}
      const result = await controller.getDrivers(query)
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(DriverEntity)
    })

    it("should forward include flags to the service", async () => {
      mockDriversService.findMany.mockResolvedValue([])
      const query = { includeCountry: true, includeNationality: true }
      await controller.getDrivers(query)
      expect(mockDriversService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: {
            country: true,
            nationality: true,
            teams: undefined,
            raceFastestLaps: undefined,
            driverStandings: undefined,
          },
        }),
      )
    })

    it("should build range filters for grandsPrixEntered when lessThan/moreThan provided", async () => {
      mockDriversService.findMany.mockResolvedValue([])
      const query: GetDriversDto = {
        grandsPrixEnteredLessThan: 200,
        grandsPrixEnteredMoreThan: 100,
      }
      await controller.getDrivers(query)
      expect(mockDriversService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            grandsPrixEntered: { lt: 200, gt: 100 },
          }),
        }),
      )
    })
  })

  describe("getDriverByID", () => {
    it("should return a DriverEntity when found", async () => {
      mockDriversService.findOne.mockResolvedValue(testDriver)
      const result = await controller.getDriverByID({ driverID: 1 })
      expect(result).toBeInstanceOf(DriverEntity)
      expect(mockDriversService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { country: true, nationality: true },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockDriversService.findOne.mockResolvedValue(null)
      await expect(controller.getDriverByID({ driverID: 999 })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe("updateDriver", () => {
    it("should update and return a DriverEntity when found", async () => {
      const updated = { ...testDriver, name: "L. Hamilton" }
      mockDriversService.update.mockResolvedValue(updated)
      const result = await controller.updateDriver(
        { driverID: 1 },
        { name: "L. Hamilton" },
      )
      expect(result).toBeInstanceOf(DriverEntity)
      expect(mockDriversService.update).toHaveBeenCalled()
    })

    it("should throw NotFoundException when not found", async () => {
      mockDriversService.update.mockResolvedValue(null)
      await expect(
        controller.updateDriver({ driverID: 999 }, { name: "Ghost" }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("deleteDriver", () => {
    it("should delete and return a DriverEntity when found", async () => {
      mockDriversService.remove.mockResolvedValue(testDriver)
      const result = await controller.deleteDriver({ driverID: 1 })
      expect(result).toBeInstanceOf(DriverEntity)
      expect(mockDriversService.remove).toHaveBeenCalledWith({ id: 1 })
    })

    it("should throw NotFoundException when not found", async () => {
      mockDriversService.remove.mockResolvedValue(null)
      await expect(controller.deleteDriver({ driverID: 999 })).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
