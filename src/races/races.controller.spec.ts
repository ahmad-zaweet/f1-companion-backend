import { NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { Status } from "@/generated/prisma/enums"
import { CircuitsService } from "../circuits/circuits.service"
import { CompetitionsService } from "../competitions/competitions.service"
import { CreateRaceDto } from "./dto/create-race.dto"
import { GetRaceDto } from "./dto/get-race.dto"
import { GetRacesDto } from "./dto/get-races.dto"
import { RaceEntity } from "./entities/race.entity"
import { RacesController } from "./races.controller"
import { RacesService } from "./races.service"

describe("RacesController", () => {
  let controller: RacesController
  const mockRacesService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(1),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }
  const mockCompetitionsService = { findOne: jest.fn() }
  const mockCircuitsService = { findOne: jest.fn() }

  const testRace = {
    id: 1,
    competitionID: 1,
    circuitID: 1,
    season: 2024,
    type: "RACE",
    laps: { total: 58 },
    distance: 307.574,
    date: new Date("2024-03-24T05:00:00.000Z"),
    weather: "Sunny",
    status: Status.COMPLETED,
  }

  const testCompetition = { id: 1, name: "Australian GP" }
  const testCircuit = { id: 1, name: "Albert Park Circuit" }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RacesController],
      providers: [
        { provide: RacesService, useValue: mockRacesService },
        { provide: CompetitionsService, useValue: mockCompetitionsService },
        { provide: CircuitsService, useValue: mockCircuitsService },
      ],
    }).compile()
    controller = module.get<RacesController>(RacesController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getRaces", () => {
    it("should return an array of RaceEntity", async () => {
      mockRacesService.findMany.mockResolvedValue([testRace])
      const query = {} as GetRacesDto
      const result = await controller.getRaces(query)
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(RaceEntity)
    })

    it("should forward include filters when includeFastestLap is true", async () => {
      mockRacesService.findMany.mockResolvedValue([])
      await controller.getRaces({
        includeCompetition: false,
        includeCircuit: false,
        includeFastestLap: true,
      } as GetRacesDto)
      expect(mockRacesService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: {
            competition: false,
            circuit: false,
            fastestLap: { include: { driver: true } },
          },
        }),
      )
    })

    it("should build range filters for season", async () => {
      mockRacesService.findMany.mockResolvedValue([])
      await controller.getRaces({
        seasonBefore: 2024,
        seasonAfter: 2020,
        includeCircuit: false,
        includeCompetition: false,
        includeFastestLap: false,
      } as GetRacesDto)
      expect(mockRacesService.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            season: { lt: 2024, gt: 2020 },
          }),
        }),
      )
    })
  })

  describe("getRaceById", () => {
    it("should return a RaceEntity when found", async () => {
      mockRacesService.findOne.mockResolvedValue(testRace)
      const result = await controller.getRaceById(
        { raceID: 1 },
        {} as GetRaceDto,
      )
      expect(result).toBeInstanceOf(RaceEntity)
      expect(mockRacesService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          competition: undefined,
          circuit: undefined,
          fastestLap: { include: { driver: undefined } },
        },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockRacesService.findOne.mockResolvedValue(null)
      await expect(
        controller.getRaceById({ raceID: 999 }, {} as GetRaceDto),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("createRace", () => {
    it("should validate competition and circuit, then create and return a RaceEntity", async () => {
      const createDto = {
        id: 1,
        competitionID: 1,
        circuitID: 1,
        season: 2024,
        type: "RACE",
        laps: { total: 58, current: null },
        fastestLap: { time: "1:24.125", driverID: 1 },
        distance: null,
        date: new Date("2024-03-24"),
        status: Status.SCHEDULED,
      } as CreateRaceDto

      mockCompetitionsService.findOne.mockResolvedValue(testCompetition)
      mockCircuitsService.findOne.mockResolvedValue(testCircuit)
      mockRacesService.create.mockResolvedValue(testRace)

      const result = await controller.createRace(createDto)

      expect(result).toBeInstanceOf(RaceEntity)
      expect(mockCompetitionsService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockCircuitsService.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      })
      expect(mockRacesService.create).toHaveBeenCalled()
    })

    it("should throw NotFoundException when competition is not found", async () => {
      mockCompetitionsService.findOne.mockResolvedValue(null)
      const createDto = {
        id: 1,
        competitionID: 999,
        circuitID: 1,
        season: 2024,
        type: "RACE",
        laps: { total: 58, current: null },
        distance: null,
        date: new Date("2024-03-24"),
        status: Status.SCHEDULED,
      } as CreateRaceDto

      await expect(controller.createRace(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockRacesService.create).not.toHaveBeenCalled()
    })

    it("should throw NotFoundException when circuit is not found", async () => {
      mockCompetitionsService.findOne.mockResolvedValue(testCompetition)
      mockCircuitsService.findOne.mockResolvedValue(null)
      const createDto = {
        id: 1,
        competitionID: 1,
        circuitID: 999,
        season: 2024,
        type: "RACE",
        laps: { total: 58, current: null },
        distance: null,
        date: new Date("2024-03-24"),
        status: Status.SCHEDULED,
      } as CreateRaceDto

      await expect(controller.createRace(createDto)).rejects.toThrow(
        NotFoundException,
      )
      expect(mockRacesService.create).not.toHaveBeenCalled()
    })
  })

  describe("updateRace", () => {
    it("should update and return a RaceEntity when found", async () => {
      const updated = { ...testRace, status: Status.CANCELLED }
      mockRacesService.update.mockResolvedValue(updated)
      const result = await controller.updateRace(
        { raceID: 1 },
        { status: Status.CANCELLED },
      )
      expect(result).toBeInstanceOf(RaceEntity)
    })

    it("should throw NotFoundException when not found", async () => {
      mockRacesService.update.mockResolvedValue(null)
      await expect(
        controller.updateRace({ raceID: 999 }, { status: Status.CANCELLED }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("deleteRace", () => {
    it("should delete and return a RaceEntity when found", async () => {
      mockRacesService.remove.mockResolvedValue(testRace)
      const result = await controller.deleteRace({ raceID: 1 })
      expect(result).toBeInstanceOf(RaceEntity)
      expect(mockRacesService.remove).toHaveBeenCalledWith({ id: 1 })
    })

    it("should throw NotFoundException when not found", async () => {
      mockRacesService.remove.mockResolvedValue(null)
      await expect(controller.deleteRace({ raceID: 999 })).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
