import { Test, TestingModule } from '@nestjs/testing';
import { DriversStandingsController } from './drivers-standings.controller';
import { DriversStandingsService } from './drivers-standings.service';

describe('DriversStandingsController', () => {
  let controller: DriversStandingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DriversStandingsController],
      providers: [DriversStandingsService],
    }).compile();

    controller = module.get<DriversStandingsController>(
      DriversStandingsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
