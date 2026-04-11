import { Module } from "@nestjs/common"
import { PrismaModule } from "nestjs-prisma"
import { CompetitionsController } from "./competitions.controller"
import { CompetitionsService } from "./competitions.service"

@Module({
  imports: [PrismaModule],
  controllers: [CompetitionsController],
  providers: [CompetitionsService],
})
export class CompetitionsModule {}
