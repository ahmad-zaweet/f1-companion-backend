import { Module } from '@nestjs/common';
import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';
import { TeamsDriversLineupsController } from './teams-drivers-lineups.controller';

@Module({
  controllers: [TeamsDriversLineupsController],
  providers: [TeamsDriversLineupsService],
})
export class TeamsDriversLineupsModule {}
