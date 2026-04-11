import { Logger, Module } from "@nestjs/common"

import { TeamsController } from "./teams.controller"
import { TeamsService } from "./teams.service"

@Module({
  controllers: [TeamsController],
  providers: [TeamsService, Logger],
})
export class TeamsModule {}
