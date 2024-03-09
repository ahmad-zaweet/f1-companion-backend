import { Module } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { RacesService } from './races.service';
import { RacesController } from './races.controller';
import { CompetitionsService } from '../competitions/competitions.service';
import { CircuitsService } from '../circuits/circuits.service';

@Module({
  imports: [PrismaModule],
  controllers: [RacesController],
  providers: [RacesService, CompetitionsService, CircuitsService],
})
export class RacesModule {}
