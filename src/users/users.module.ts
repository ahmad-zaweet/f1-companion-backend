import { Logger, Module } from "@nestjs/common"
import { PrismaModule } from "nestjs-prisma"
import { UsersController } from "./users.controller"
import { UsersService } from "./users.service"

@Module({
  imports: [PrismaModule],
  exports: [UsersService],
  controllers: [UsersController],
  providers: [UsersService, Logger],
})
export class UsersModule {}
