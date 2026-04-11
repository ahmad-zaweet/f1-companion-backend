import { InternalServerErrorException, NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { CompetitionsController } from "@/competitions/competitions.controller"
import { CompetitionsService } from "@/competitions/competitions.service"
import { CreateCompetitionDto } from "@/competitions/dto/create-competition.dto"
import { GetCompetitionQueryDto } from "@/competitions/dto/get-competition.query.dto"
import { GetCompetitionsDto } from "@/competitions/dto/get-competitions.query.dto"
import { CompetitionEntity } from "@/competitions/entities/competition.entity"

describe("CompetitionsController", () => {
  let controller: CompetitionsController
  const mockCompetitionsService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(1),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }

  const testCompetition = {
    id: 1,
    name: "Australian Grand Prix",
    country: "Australia",
    city: "Melbourne",
  }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompetitionsController],
      providers: [
        { provide: CompetitionsService, useValue: mockCompetitionsService },
      ],
    }).compile()
    controller = module.get<CompetitionsController>(CompetitionsController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("createCompetition", () => {
    it("should create and return a CompetitionEntity", async () => {
      const createDto: CreateCompetitionDto = {
        id: 1,
        name: "Australian Grand Prix",
        country: "Australia",
        city: "Melbourne",
      }
      mockCompetitionsService.create.mockResolvedValue(testCompetition)
      const result = await controller.createCompetition(createDto)
      expect(result).toEqual(new CompetitionEntity(testCompetition))
      expect(mockCompetitionsService.create).toHaveBeenCalledWith(createDto)
    })

    it("should throw InternalServerErrorException when the service fails", async () => {
      const createDto: CreateCompetitionDto = {
        id: 1,
        name: "Test GP",
      }
      mockCompetitionsService.create.mockRejectedValue(new Error("DB error"))
      await expect(controller.createCompetition(createDto)).rejects.toThrow(
        InternalServerErrorException,
      )
    })
  })

  describe("getCompetitions", () => {
    it("should return an array of CompetitionEntity", async () => {
      mockCompetitionsService.findMany.mockResolvedValue([testCompetition])
      const query: GetCompetitionsDto = {}
      const result = await controller.getCompetitions(query)
      expect(result.data).toEqual([new CompetitionEntity(testCompetition)])
    })

    it("should forward city/country filters with not: null constraint", async () => {
      mockCompetitionsService.findMany.mockResolvedValue([])
      const query: GetCompetitionsDto = { city: "Melbourne", country: "Aus" }
      await controller.getCompetitions(query)
      expect(mockCompetitionsService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            city: { contains: "Melbourne", not: null },
            country: { contains: "Aus", not: null },
          },
          include: { races: undefined, circuit: undefined },
        }),
      )
    })
  })

  describe("getCompetitionByID", () => {
    it("should return a CompetitionEntity when found", async () => {
      mockCompetitionsService.findOne.mockResolvedValue(testCompetition)
      const result = await controller.getCompetitionByID(
        { competitionID: 1 },
        { includeRaces: true, includeCircuit: false },
      )
      expect(result).toEqual(new CompetitionEntity(testCompetition))
      expect(mockCompetitionsService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { races: true, circuit: false },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockCompetitionsService.findOne.mockResolvedValue(null)
      await expect(
        controller.getCompetitionByID({ competitionID: 999 }, {
          includeRaces: false,
          includeCircuit: false,
        } as GetCompetitionQueryDto),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service error", async () => {
      mockCompetitionsService.findOne.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.getCompetitionByID({ competitionID: 1 }, {
          includeRaces: false,
          includeCircuit: false,
        } as GetCompetitionQueryDto),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })

  describe("updateCompetition", () => {
    it("should update and return a CompetitionEntity when found", async () => {
      const updated = { ...testCompetition, name: "Updated GP" }
      mockCompetitionsService.update.mockResolvedValue(updated)
      const result = await controller.updateCompetition(
        { competitionID: 1 },
        { name: "Updated GP" },
      )
      expect(result).toEqual(new CompetitionEntity(updated))
      expect(mockCompetitionsService.update).toHaveBeenCalledWith({
        data: { name: "Updated GP" },
        where: { id: 1 },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockCompetitionsService.update.mockResolvedValue(null)
      await expect(
        controller.updateCompetition({ competitionID: 999 }, { name: "Ghost" }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("deleteCompetition", () => {
    it("should delete and return a CompetitionEntity when found", async () => {
      mockCompetitionsService.remove.mockResolvedValue(testCompetition)
      const result = await controller.deleteCompetition({ competitionID: 1 })
      expect(result).toEqual(new CompetitionEntity(testCompetition))
      expect(mockCompetitionsService.remove).toHaveBeenCalledWith({ id: 1 })
    })

    it("should throw NotFoundException when not found", async () => {
      mockCompetitionsService.remove.mockResolvedValue(null)
      await expect(
        controller.deleteCompetition({ competitionID: 999 }),
      ).rejects.toThrow(NotFoundException)
    })

    it("should throw InternalServerErrorException on service error", async () => {
      mockCompetitionsService.remove.mockRejectedValue(new Error("DB error"))
      await expect(
        controller.deleteCompetition({ competitionID: 1 }),
      ).rejects.toThrow(InternalServerErrorException)
    })
  })
})
