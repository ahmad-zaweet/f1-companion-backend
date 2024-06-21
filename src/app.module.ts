import { APP_GUARD } from '@nestjs/core';
import { Global, HttpStatus, Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import {
  PrismaModule,
  providePrismaClientExceptionFilter,
} from 'nestjs-prisma';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompetitionsModule } from './competitions/competitions.module';
import { TeamsModule } from './teams/teams.module';
import { CircuitsModule } from './circuits/circuits.module';
import { DriversModule } from './drivers/drivers.module';
import { RacesModule } from './races/races.module';
import { TeamsStandingsModule } from './teams-standings/teams-standings.module';
import { DriversStandingsModule } from './drivers-standings/drivers-standings.module';
import { TeamsDriversLineupsModule } from './teams-drivers-lineups/teams-drivers-lineups.module';
import swaggerConfig from '../config/swagger.config';

@Global()
@Module({
  providers: [
    providePrismaClientExceptionFilter({
      // Prisma Error Code: HTTP Status Response
      P2000: HttpStatus.BAD_REQUEST,
      P2002: HttpStatus.CONFLICT,
      P2025: HttpStatus.NOT_FOUND,
      P2014: HttpStatus.CONFLICT,
    }),
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    AppService,
    Logger,
  ],
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 2000,
        limit: 3,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),
    ConfigModule.forRoot({
      load: [swaggerConfig],
    }),
    PrismaModule.forRoot({
      prismaServiceOptions: {
        explicitConnect: true,
        prismaOptions: {
          errorFormat: 'minimal',
        },
      },
    }),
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
  ],
  controllers: [AppController],
})
export class AppModule {}
