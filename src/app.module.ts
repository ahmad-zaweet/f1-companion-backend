import { CacheInterceptor, CacheModule } from "@nestjs/cache-manager"
import { Global, Logger, Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core"
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler"
import { AnalyticsModule } from "@/analytics/analytics.module"
import { AppController } from "@/app.controller"
import { AppService } from "@/app.service"
import { AuthModule } from "@/auth/auth.module"
import { CircuitsModule } from "@/circuits/circuits.module"
import { PrismaService } from "@/common/prisma.service"
import { PrismaExceptionFilter } from "@/common/prisma-exception.filter"
import { CompetitionsModule } from "@/competitions/competitions.module"
import { DriversModule } from "@/drivers/drivers.module"
import { DriversStandingsModule } from "@/drivers-standings/drivers-standings.module"
import { HealthModule } from "@/health/health.module"
import { RacesModule } from "@/races/races.module"
import { TeamsModule } from "@/teams/teams.module"
import { TeamsDriversLineupsModule } from "@/teams-drivers-lineups/teams-drivers-lineups.module"
import { TeamsStandingsModule } from "@/teams-standings/teams-standings.module"
import { UsersModule } from "@/users/users.module"
import swaggerConfig from "../config/swagger.config"

@Global()
@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: PrismaExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
    PrismaService,
    AppService,
    Logger,
  ],
  imports: [
    ConfigModule.forRoot({
      load: [swaggerConfig],
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ttl: configService.get<number>("CACHE_TTL") ?? 300,
        max: configService.get<number>("CACHE_MAX") ?? 100,
      }),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        name: "short",
        ttl: 2000,
        limit: 3,
      },
      {
        name: "medium",
        ttl: 10000,
        limit: 20,
      },
      {
        name: "long",
        ttl: 60000,
        limit: 100,
      },
    ]),
    UsersModule,
    AuthModule,
    CompetitionsModule,
    TeamsModule,
    CircuitsModule,
    DriversModule,
    RacesModule,
    TeamsStandingsModule,
    DriversStandingsModule,
    TeamsDriversLineupsModule,
    HealthModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  exports: [PrismaService],
})
export class AppModule {}
