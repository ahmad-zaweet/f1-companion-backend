import { Module } from "@nestjs/common"

import { CircuitsService } from "../circuits/circuits.service"
import { CompetitionsService } from "../competitions/competitions.service"
import { RacesController } from "./races.controller"
import { RacesService } from "./races.service"

@Module({
  controllers: [RacesController],
  providers: [RacesService, CompetitionsService, CircuitsService],
})
export class RacesModule {}
