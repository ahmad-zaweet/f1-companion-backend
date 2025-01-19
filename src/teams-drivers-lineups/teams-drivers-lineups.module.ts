import { Logger, Module } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';
import { TeamsDriversLineupsController } from './teams-drivers-lineups.controller';
import { DriversService } from '../drivers/drivers.service';
import { TeamsService } from '../teams/teams.service';

@Module({
  imports: [PrismaModule],
  controllers: [TeamsDriversLineupsController],
  providers: [TeamsDriversLineupsService, DriversService, TeamsService, Logger],
})
export class TeamsDriversLineupsModule {}
