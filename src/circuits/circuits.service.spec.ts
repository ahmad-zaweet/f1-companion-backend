import { Test, TestingModule } from '@nestjs/testing';
import { when } from 'jest-when';
import { PrismaService } from 'nestjs-prisma';
import { CircuitsService } from './circuits.service';

const testCircuitWithoutCompetition = {
  id: 1,
  name: 'Albert Park Circuit',
  image: 'https://media-4.api-sports.io/formula-1/circuits/1.png',
  competitionID: 1,
  firstGrandPrix: 1996,
  laps: 58,
  length: '5.303',
  raceDistance: '307.574',
  lapRecord: {
    time: '1:24.125',
    driver: 'Michael Schumacher',
    year: '2004',
  },
  capacity: 80000,
  opened: 1953,
  owner: null,
};
const testCircuitWithCompetition = {
  id: 1,
  name: 'Albert Park Circuit',
  image: 'https://media-4.api-sports.io/formula-1/circuits/1.png',
  competitionID: 1,
  firstGrandPrix: 1996,
  laps: 58,
  length: 5.303,
  raceDistance: 307.574,
  lapRecord: {
    time: '1:24.125',
    driver: 'Michael Schumacher',
    year: '2004',
  },
  capacity: 80000,
  opened: 1953,
  owner: null,
  competition: {
    id: 1,
    name: 'Australia Grand Prix',
    country: 'Australia',
    city: 'Melbourne',
  },
};
const circuitsArrayWithoutCompetition = [
  testCircuitWithoutCompetition,
  {
    id: 2,
    name: 'Bahrain International Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/2.png',
    competitionID: 2,
    firstGrandPrix: 2004,
    laps: 57,
    length: 5.412,
    raceDistance: 308.238,
    lapRecord: {
      time: '1:31.447',
      driver: 'Pedro de la Rosa',
      year: '2005',
    },
    capacity: 70000,
    opened: 2004,
    owner: null,
  },
  {
    id: 3,
    name: 'Hanoi Street Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/3.png',
    competitionID: 3,
    firstGrandPrix: 2020,
    laps: 55,
    length: 5.607,
    raceDistance: 308.715,
    lapRecord: {
      time: null,
      driver: null,
      year: null,
    },
    capacity: null,
    opened: null,
    owner: null,
  },
  {
    id: 4,
    name: 'Shanghai International Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/4.png',
    competitionID: 4,
    firstGrandPrix: 2004,
    laps: 56,
    length: 5.451,
    raceDistance: 305.066,
    lapRecord: {
      time: '1:32.238',
      driver: 'Michael Schumacher',
      year: '2004',
    },
    capacity: 200000,
    opened: 2004,
    owner: 'Shanghai Jiushi Group',
  },
  {
    id: 5,
    name: 'Circuit Zandvoort',
    image: 'https://media-4.api-sports.io/formula-1/circuits/5.png',
    competitionID: 5,
    firstGrandPrix: 1952,
    laps: 72,
    length: 4.259,
    raceDistance: 306.587,
    lapRecord: {
      time: '1:11.097',
      driver: 'Lewis Hamilton',
      year: '2021',
    },
    capacity: 105000,
    opened: 1939,
    owner: 'Chapman Andretti',
  },
];
const circuitsArrayWithCompetition = [
  {
    id: 1,
    name: 'Albert Park Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/1.png',
    competitionID: 1,
    firstGrandPrix: 1996,
    laps: 58,
    length: 5.303,
    raceDistance: 307.574,
    lapRecord: {
      time: '1:24.125',
      driver: 'Michael Schumacher',
      year: '2004',
    },
    capacity: 80000,
    opened: 1953,
    owner: null,
    competition: {
      id: 1,
      name: 'Australia Grand Prix',
      country: 'Australia',
      city: 'Melbourne',
    },
  },
  {
    id: 2,
    name: 'Bahrain International Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/2.png',
    competitionID: 2,
    firstGrandPrix: 2004,
    laps: 57,
    length: 5.412,
    raceDistance: 308.238,
    lapRecord: {
      time: '1:31.447',
      driver: 'Pedro de la Rosa',
      year: '2005',
    },
    capacity: 70000,
    opened: 2004,
    owner: null,
    competition: {
      id: 2,
      name: 'Bahrain Grand Prix',
      country: 'Bahrain',
      city: 'Sakhir',
    },
  },
  {
    id: 3,
    name: 'Hanoi Street Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/3.png',
    competitionID: 3,
    firstGrandPrix: 2020,
    laps: 55,
    length: 5.607,
    raceDistance: 308.715,
    lapRecord: {
      time: null,
      driver: null,
      year: null,
    },
    capacity: null,
    opened: null,
    owner: null,
    competition: {
      id: 3,
      name: 'Vietnam Grand Prix',
      country: 'Vietnam',
      city: 'Hanoï',
    },
  },
  {
    id: 4,
    name: 'Shanghai International Circuit',
    image: 'https://media-4.api-sports.io/formula-1/circuits/4.png',
    competitionID: 4,
    firstGrandPrix: 2004,
    laps: 56,
    length: 5.451,
    raceDistance: 305.066,
    lapRecord: {
      time: '1:32.238',
      driver: 'Michael Schumacher',
      year: '2004',
    },
    capacity: 200000,
    opened: 2004,
    owner: 'Shanghai Jiushi Group',
    competition: {
      id: 4,
      name: 'China Grand Prix',
      country: 'China',
      city: 'Shanghai',
    },
  },
  {
    id: 5,
    name: 'Circuit Zandvoort',
    image: 'https://media-4.api-sports.io/formula-1/circuits/5.png',
    competitionID: 5,
    firstGrandPrix: 1952,
    laps: 72,
    length: 4.259,
    raceDistance: 306.587,
    lapRecord: {
      time: '1:11.097',
      driver: 'Lewis Hamilton',
      year: '2021',
    },
    capacity: 105000,
    opened: 1939,
    owner: 'Chapman Andretti',
    competition: {
      id: 5,
      name: 'Netherlands Grand Prix',
      country: 'Netherlands',
      city: 'Zandvoort',
    },
  },
];

const numberOfCircuitsToSkip: number = 2;

// TODO Add more tests
const findManyMock = jest.fn();
when(findManyMock)
  .calledWith({})
  .mockResolvedValue(circuitsArrayWithoutCompetition)
  .calledWith({ include: { competition: true } })
  .mockResolvedValue(circuitsArrayWithCompetition)
  .calledWith({ skip: numberOfCircuitsToSkip })
  .mockResolvedValue(
    circuitsArrayWithoutCompetition.slice(numberOfCircuitsToSkip),
  )
  .calledWith({ take: numberOfCircuitsToSkip })
  .mockResolvedValue(
    circuitsArrayWithoutCompetition.slice(0, numberOfCircuitsToSkip),
  )
  .calledWith({ take: numberOfCircuitsToSkip, skip: numberOfCircuitsToSkip })
  .mockResolvedValue(
    circuitsArrayWithoutCompetition.slice(
      numberOfCircuitsToSkip,
      numberOfCircuitsToSkip,
    ),
  );

const findUniqueMock = jest.fn();
when(findUniqueMock)
  .calledWith({
    where: { id: testCircuitWithoutCompetition.id },
  })
  .mockResolvedValue(testCircuitWithoutCompetition)
  .calledWith({ where: { id: 0 } })
  .mockResolvedValue(null);

const createMock = jest.fn();
when(createMock)
  .calledWith({
    data: testCircuitWithCompetition,
  })
  .mockResolvedValue(testCircuitWithCompetition);

const db = {
  circuit: {
    findMany: findManyMock,
    findUnique: findUniqueMock,
    create: createMock,
    update: jest.fn().mockResolvedValue(testCircuitWithoutCompetition),
    delete: jest.fn().mockResolvedValue(testCircuitWithoutCompetition),
  },
};

describe('CircuitsService', () => {
  let service: CircuitsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: PrismaService,
          useValue: db,
        },
        CircuitsService,
      ],
    }).compile();
    service = module.get<CircuitsService>(CircuitsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findMany', () => {
    it('should be defined', () => {
      expect(service.findMany).toBeDefined();
    });

    it('should fetch from the database and return all circuits without including competition details.', async () => {
      const circuits = await service.findMany({});
      expect(circuits).toEqual(circuitsArrayWithoutCompetition);
    });

    it('should fetch and return an array of circuit entities including their associated competition details, ensuring the array is not empty.', async () => {
      const circuits = await service.findMany({
        include: { competition: true },
      });
      expect(circuits).toEqual(circuitsArrayWithCompetition);
      expect(circuits.length).toBeGreaterThan(0); // Ensure that the array is not empty
    });

    it(`should return an array of circuits without related competition with the first ${numberOfCircuitsToSkip} excluded`, async () => {
      const circuits = await service.findMany({
        skip: numberOfCircuitsToSkip,
      });
      expect(circuits).toEqual(
        circuitsArrayWithoutCompetition.slice(numberOfCircuitsToSkip),
      );
    });

    test(`should return an array of circuits containing the first ${numberOfCircuitsToSkip} entries only without related competition`, async () => {
      const circuits = await service.findMany({
        take: numberOfCircuitsToSkip,
      });
      expect(circuits).toEqual(
        circuitsArrayWithoutCompetition.slice(0, numberOfCircuitsToSkip),
      );
    });

    it('should return an empty array when filters are applied that exceed the size of the expected array', async () => {
      const circuits = await service.findMany({
        take: numberOfCircuitsToSkip,
        skip: numberOfCircuitsToSkip,
      });
      expect(circuits).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should be defined', () => {
      expect(service.findOne).toBeDefined();
    });

    it('should return a single circuit if the given ID matches a circuit', async () => {
      const circuit = await service.findOne({
        where: { id: testCircuitWithoutCompetition.id },
      });
      expect(circuit).toEqual(testCircuitWithoutCompetition);
    });

    it('should return `null` if the given ID does not match an existing circuit', async () => {
      const circuit = await service.findOne({
        where: { id: 0 },
      });
      expect(circuit).toEqual(null);
    });
  });

  describe('create', () => {
    it('should be defined', () => {
      expect(service.create).toBeDefined();
    });
  });
});
