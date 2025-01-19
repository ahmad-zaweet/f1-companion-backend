import { Logger, Module } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';

@Module({
  imports: [PrismaModule],
  controllers: [TeamsController],
  providers: [TeamsService, Logger],
})
export class TeamsModule {}
