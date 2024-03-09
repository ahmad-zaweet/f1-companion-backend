import { Test, TestingModule } from '@nestjs/testing';
import { DriversStandingsService } from './drivers-standings.service';

describe('DriversStandingsService', () => {
  let service: DriversStandingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DriversStandingsService],
    }).compile();

    service = module.get<DriversStandingsService>(DriversStandingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
