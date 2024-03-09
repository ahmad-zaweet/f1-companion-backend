import { Module } from '@nestjs/common';
import { DriversStandingsService } from './drivers-standings.service';
import { DriversStandingsController } from './drivers-standings.controller';

@Module({
  controllers: [DriversStandingsController],
  providers: [DriversStandingsService],
})
export class DriversStandingsModule {}
