import { Test, TestingModule } from '@nestjs/testing';
import { DriversStandingsController } from './drivers-standings.controller';
import { DriversStandingsService } from './drivers-standings.service';
import { DriversService } from '../drivers/drivers.service';
import { TeamsService } from '../teams/teams.service';
import { Logger } from '@nestjs/common';

describe('DriversStandingsController', () => {
  let controller: DriversStandingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DriversStandingsController],
      providers: [
        { provide: DriversStandingsService, useValue: {} },
        { provide: DriversService, useValue: {} },
        { provide: TeamsService, useValue: {} },
        { provide: Logger, useValue: { error: jest.fn() } },
      ],
    }).compile();

    controller = module.get<DriversStandingsController>(
      DriversStandingsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
