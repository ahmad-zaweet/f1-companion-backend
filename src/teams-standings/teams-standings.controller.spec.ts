import { Test, TestingModule } from '@nestjs/testing';
import { TeamsStandingsController } from './teams-standings.controller';
import { TeamsStandingsService } from './teams-standings.service';

describe('TeamsStandingsController', () => {
  let controller: TeamsStandingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamsStandingsController],
      providers: [TeamsStandingsService],
    }).compile();

    controller = module.get<TeamsStandingsController>(TeamsStandingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
