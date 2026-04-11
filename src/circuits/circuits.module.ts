import { Module } from "@nestjs/common"

import { CompetitionsService } from "../competitions/competitions.service"
import { CircuitsController } from "./circuits.controller"
import { CircuitsService } from "./circuits.service"

@Module({
  controllers: [CircuitsController],
  providers: [CircuitsService, CompetitionsService],
})
export class CircuitsModule {}
