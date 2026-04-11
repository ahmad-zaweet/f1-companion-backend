import { Logger, Module } from "@nestjs/common"
import { PrismaModule } from "nestjs-prisma"
import { TeamsService } from "../teams/teams.service"
import { TeamsStandingsController } from "./teams-standings.controller"
import { TeamsStandingsService } from "./teams-standings.service"

@Module({
  imports: [PrismaModule],
  controllers: [TeamsStandingsController],
  providers: [TeamsStandingsService, TeamsService, Logger],
})
export class TeamsStandingsModule {}
