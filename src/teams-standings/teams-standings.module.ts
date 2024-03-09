import { Module } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { TeamsStandingsService } from './teams-standings.service';
import { TeamsStandingsController } from './teams-standings.controller';
import { TeamsService } from '../teams/teams.service';

@Module({
  imports: [PrismaModule],
  controllers: [TeamsStandingsController],
  providers: [TeamsStandingsService, TeamsService],
})
export class TeamsStandingsModule {}
