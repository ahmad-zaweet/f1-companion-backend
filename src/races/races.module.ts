import { Module } from "@nestjs/common"
import { PrismaModule } from "nestjs-prisma"
import { CircuitsService } from "../circuits/circuits.service"
import { CompetitionsService } from "../competitions/competitions.service"
import { RacesController } from "./races.controller"
import { RacesService } from "./races.service"

@Module({
  imports: [PrismaModule],
  controllers: [RacesController],
  providers: [RacesService, CompetitionsService, CircuitsService],
})
export class RacesModule {}
