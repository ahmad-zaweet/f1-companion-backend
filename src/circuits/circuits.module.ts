import { Module } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { CircuitsController } from './circuits.controller';
import { CircuitsService } from './circuits.service';
import { CompetitionsService } from '../competitions/competitions.service';

@Module({
  imports: [PrismaModule],
  controllers: [CircuitsController],
  providers: [CircuitsService, CompetitionsService],
})
export class CircuitsModule {}
