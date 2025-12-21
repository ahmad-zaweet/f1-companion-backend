import { Logger, Module } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { DriversService } from '../drivers/drivers.service';
import { TeamsService } from '../teams/teams.service';
import { TeamsDriversLineupsController } from './teams-drivers-lineups.controller';
import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';

@Module({
  imports: [PrismaModule],
  controllers: [TeamsDriversLineupsController],
  providers: [TeamsDriversLineupsService, DriversService, TeamsService, Logger],
})
export class TeamsDriversLineupsModule {}
