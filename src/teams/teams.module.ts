import { Logger, Module } from "@nestjs/common"
import { PrismaModule } from "nestjs-prisma"
import { TeamsController } from "./teams.controller"
import { TeamsService } from "./teams.service"

@Module({
  imports: [PrismaModule],
  controllers: [TeamsController],
  providers: [TeamsService, Logger],
})
export class TeamsModule {}
