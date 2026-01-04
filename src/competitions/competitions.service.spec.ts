import { Test, TestingModule } from '@nestjs/testing';
import { when } from 'jest-when';
import { PrismaService } from 'nestjs-prisma';
import { CompetitionsService } from './competitions.service';
import { Competition } from '@prisma/client';

const testCompetition: Competition = {
  id: 1,
  name: 'Australia Grand Prix',
  country: 'Australia',
  city: 'Melbourne',
};

const competitionsArray: Competition[] = [
  testCompetition,
  {
    id: 2,
    name: 'Bahrain Grand Prix',
    country: 'Bahrain',
    city: 'Sakhir',
  },
  {
    id: 3,
    name: 'Vietnam Grand Prix',
    country: 'Vietnam',
    city: 'Hanoï',
  },
];

const skipCount = 1;

// Define Mock Functions
const findManyMock = jest.fn();
when(findManyMock)
  .calledWith({})
  .mockResolvedValue(competitionsArray)
  .calledWith({ skip: skipCount })
  .mockResolvedValue(competitionsArray.slice(skipCount))
  .calledWith({ take: skipCount })
  .mockResolvedValue(competitionsArray.slice(0, skipCount));

const findUniqueMock = jest.fn();
when(findUniqueMock)
  .calledWith({ where: { id: testCompetition.id } })
  .mockResolvedValue(testCompetition)
  .calledWith({ where: { id: 999 } })
  .mockResolvedValue(null);

const createMock = jest.fn();
when(createMock)
  .calledWith({ data: testCompetition })
  .mockResolvedValue(testCompetition);

const updateMock = jest.fn();
const deleteMock = jest.fn();

const dbMock = {
  competition: {
    findMany: findManyMock,
    findUnique: findUniqueMock,
    create: createMock,
    update: updateMock,
    delete: deleteMock,
  },
};

describe('CompetitionsService', () => {
  let service: CompetitionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompetitionsService,
        {
          provide: PrismaService,
          useValue: dbMock,
        },
      ],
    }).compile();

    service = module.get<CompetitionsService>(CompetitionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a competition', async () => {
      const result = await service.create(testCompetition);
      expect(result).toEqual(testCompetition);
      expect(createMock).toHaveBeenCalledWith({ data: testCompetition });
    });
  });

  describe('findMany', () => {
    it('should return all competitions when no params are provided', async () => {
      const result = await service.findMany({});
      expect(result).toEqual(competitionsArray);
    });

    it('should return a sliced array when skip is applied', async () => {
      const result = await service.findMany({ skip: skipCount });
      expect(result).toEqual(competitionsArray.slice(skipCount));
    });

    it('should return limited results when take is applied', async () => {
      const result = await service.findMany({ take: skipCount });
      expect(result).toEqual(competitionsArray.slice(0, skipCount));
    });
  });

  describe('findOne', () => {
    it('should return a competition when a valid ID is provided', async () => {
      const result = await service.findOne({
        where: { id: testCompetition.id },
      });
      expect(result).toEqual(testCompetition);
    });

    it('should return null when an invalid ID is provided', async () => {
      const result = await service.findOne({ where: { id: 999 } });
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update and return the competition', async () => {
      const updateData = { name: 'Updated GP' };
      when(updateMock)
        .calledWith({ where: { id: 1 }, data: updateData })
        .mockResolvedValue({ ...testCompetition, ...updateData });

      const result = await service.update({
        where: { id: 1 },
        data: updateData,
      });
      expect(result?.name).toEqual('Updated GP');
    });
  });

  describe('remove', () => {
    it('should delete and return the competition', async () => {
      const deleteWhere = { id: 1 };

      // The mock must expect the object wrapped in a 'where' key
      when(deleteMock)
        .calledWith({ where: deleteWhere })
        .mockResolvedValue(testCompetition);

      const result = await service.remove(deleteWhere);

      expect(result).toEqual(testCompetition);
      expect(deleteMock).toHaveBeenCalledWith({ where: deleteWhere });
    });
  });
});
