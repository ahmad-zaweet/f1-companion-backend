import { InternalServerErrorException, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { CompetitionsService } from "../competitions/competitions.service"
import { CircuitsController } from "./circuits.controller"
import { CircuitsService } from "./circuits.service"
import { CreateCircuitBodyDto } from "./dto/create-circuit.body.dto"
import { GetCircuitQueryDto } from "./dto/get-circuit.query.dto"
import { GetCircuitsQueryDto } from "./dto/get-circuits.query.dto"
import { CircuitEntity } from "./entities/circuit.entity"

describe("CircuitsController", () => {
  let controller: CircuitsController
  const mockCircuitsService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockCompetitionsService = { findOne: jest.fn() }

  const testCircuit = {
    id: 1,
    name: "Albert Park Circuit",
    image: "https://example.com/circuit.png",
    competitionID: 1,
    firstGrandPrix: 1996,
    laps: 58,
    length: "5.303",
    raceDistance: "307.574",
    lapRecord: { time: "1:24.125", driver: "M. Schumacher", year: "2004" },
    capacity: 80000,
    opened: 1953,
    owner: null,
  }

  const testCompetition = { id: 1, name: "Australian GP" }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CircuitsController],
      providers: [
        { provide: CircuitsService, useValue: mockCircuitsService },
        { provide: CompetitionsService, useValue: mockCompetitionsService },
      ],
    }).compile()
    controller = module.get<CircuitsController>(CircuitsController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getCircuits", () => {
    it("should return an array of CircuitEntity", async () => {
      mockCircuitsService.findMany.mockResolvedValue([testCircuit])
      const query: GetCircuitsQueryDto = {}
      const result = await controller.getCircuits(query)
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(CircuitEntity)
    })

    it("should build range filters for firstGrandPrix", async () => {
      mockCircuitsService.findMany.mockResolvedValue([])
      await controller.getCircuits({
        firstGrandPrixBefore: 2000,
        firstGrandPrixAfter: 1990,
      })
      expect(mockCircuitsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            firstGrandPrix: { lt: 2000, gt: 1990 },
          }),
        }),
      )
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockCircuitsService.findMany.mockRejectedValue(new Error("DB error"))
      await expect(controller.getCircuits({})).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })

  describe("getCircuitByID", () => {
    it("should return a CircuitEntity when found", async () => {
      mockCircuitsService.findOne.mockResolvedValue(testCircuit)
      const result = await controller.getCircuitByID(
        { circuitID: 1 },
        { includeCompetition: true },
      )
      expect(result).toBeInstanceOf(CircuitEntity)
      expect(mockCircuitsService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { competition: true },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockCircuitsService.findOne.mockResolvedValue(null)
      await expect(
        controller.getCircuitByID({ circuitID: 999 }, {
          includeCompetition: false,
        } as GetCircuitQueryDto),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockCircuitsService.findOne.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.getCircuitByID({ circuitID: 1 }, {
          includeCompetition: false,
        } as GetCircuitQueryDto),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("create", () => {
    it("should validate competition, then create and return a CircuitEntity", async () => {
      const createDto: CreateCircuitBodyDto = {
        id: 1,
        name: "Albert Park Circuit",
        firstGrandPrix: 1996,
        laps: 58,
        length: 5.303,
        raceDistance: 307.574,
        lapRecord: { time: "1:24.125", driver: "M. Schumacher", year: "2004" },
        competitionID: 1,
      }

      mockCompetitionsService.findOne.mockResolvedValue(testCompetition)
      mockCircuitsService.create.mockResolvedValue(testCircuit)

      const result = await controller.create(createDto)

      expect(result).toBeInstanceOf(CircuitEntity)
      expect(mockCompetitionsService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockCircuitsService.create).toHaveBeenCalled()
    })

    it("should throw NotFoundException when competition is not found", async () => {
      mockCompetitionsService.findOne.mockResolvedValue(null)
      const createDto: CreateCircuitBodyDto = {
        id: 1,
        name: "Test Circuit",
        firstGrandPrix: 2024,
        laps: 50,
        length: 5.0,
        raceDistance: 250.0,
        lapRecord: { time: "1:30.000", driver: "Test", year: "2024" },
        competitionID: 999,
      }

      await expect(controller.create(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockCircuitsService.create).not.toHaveBeenCalled()
    })

    it("should throw InternalServerErrorException when competition fetch fails", async () => {
      mockCompetitionsService.findOne.mockRejectedValue(new Error("DB error"))
      const createDto: CreateCircuitBodyDto = {
        id: 1,
        name: "Test Circuit",
        firstGrandPrix: 2024,
        laps: 50,
        length: 5.0,
        raceDistance: 250.0,
        lapRecord: { time: "1:30.000", driver: "Test", year: "2024" },
        competitionID: 1,
      }

      await expect(controller.create(createDto)).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })

  describe("updateCircuit", () => {
    it("should update and return a CircuitEntity when found", async () => {
      const updated = { ...testCircuit, name: "Updated Circuit" }
      mockCircuitsService.update.mockResolvedValue(updated)
      const result = await controller.updateCircuit(
        { circuitID: 1 },
        { name: "Updated Circuit" },
      )
      expect(result).toBeInstanceOf(CircuitEntity)
    })

    it("should throw NotFoundException when not found", async () => {
      mockCircuitsService.update.mockResolvedValue(null)
      await expect(
        controller.updateCircuit({ circuitID: 999 }, { name: "Ghost" }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockCircuitsService.update.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.updateCircuit({ circuitID: 1 }, { name: "Error" }),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("deleteCircuit", () => {
    it("should delete and return a CircuitEntity when found", async () => {
      mockCircuitsService.remove.mockResolvedValue(testCircuit)
      const result = await controller.deleteCircuit({ circuitID: 1 })
      expect(result).toBeInstanceOf(CircuitEntity)
      expect(mockCircuitsService.remove).toHaveBeenCalledWith({
        where: { id: 1 },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockCircuitsService.remove.mockResolvedValue(null)
      await expect(
        controller.deleteCircuit({ circuitID: 999 }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockCircuitsService.remove.mockRejectedValue(new Error("DB error"))
      await expect(controller.deleteCircuit({ circuitID: 1 })).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })
})
