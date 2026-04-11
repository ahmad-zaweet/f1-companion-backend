import { Logger, Module } from "@nestjs/common"

import { DriversService } from "src/drivers/drivers.service"
import { TeamsService } from "src/teams/teams.service"
import { DriversStandingsController } from "./drivers-standings.controller"
import { DriversStandingsService } from "./drivers-standings.service"

@Module({
  controllers: [DriversStandingsController],
  providers: [DriversStandingsService, DriversService, TeamsService, Logger],
})
export class DriversStandingsModule {}
