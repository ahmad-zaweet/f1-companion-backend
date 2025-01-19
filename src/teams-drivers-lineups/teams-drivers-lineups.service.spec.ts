import { Test, TestingModule } from '@nestjs/testing';
import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';

describe('TeamsDriversLineupsService', () => {
  let service: TeamsDriversLineupsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeamsDriversLineupsService],
    }).compile();

    service = module.get<TeamsDriversLineupsService>(
      TeamsDriversLineupsService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
