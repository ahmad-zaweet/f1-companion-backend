import { Logger, Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { PassportModule } from "@nestjs/passport"
import { PrismaModule } from "nestjs-prisma"
import { UsersModule } from "src/users/users.module"
import { AuthController } from "./auth.controller"
import { AuthService } from "./auth.service"
import { LocalStrategy } from "./auth-strategies/local.strategy"
import { SessionSerializer } from "./session.serializer"

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    PassportModule.register({ session: true }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, SessionSerializer, Logger],
})
export class AuthModule {}
