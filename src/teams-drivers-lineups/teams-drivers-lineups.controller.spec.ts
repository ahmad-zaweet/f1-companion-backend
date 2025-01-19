import { Test, TestingModule } from '@nestjs/testing';
import { TeamsDriversLineupsController } from './teams-drivers-lineups.controller';
import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';

describe('TeamsDriversLineupsController', () => {
  let controller: TeamsDriversLineupsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamsDriversLineupsController],
      providers: [TeamsDriversLineupsService],
    }).compile();

    controller = module.get<TeamsDriversLineupsController>(
      TeamsDriversLineupsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
