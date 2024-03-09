import { Test, TestingModule } from '@nestjs/testing';
import { TeamsStandingsService } from './teams-standings.service';

describe('TeamsStandingsService', () => {
  let service: TeamsStandingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeamsStandingsService],
    }).compile();

    service = module.get<TeamsStandingsService>(TeamsStandingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
