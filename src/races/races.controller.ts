import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { RacesService } from './races.service';
import { CreateRaceDto } from './dto/create-race.dto';
import { CircuitsService } from '../circuits/circuits.service';
import { CompetitionsService } from '../competitions/competitions.service';
import { AuthenticatedGuard } from '../auth/auth-guards/authenticated.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Prisma, Role } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RaceEntity } from './entities/race.entity';
import { GetRacesDto } from './dto/get-races.dto';
import { GetRaceParams } from './dto/params/get-race.params';
import { GetRaceDto } from './dto/get-race.dto';
import { UpdateRaceDto } from './dto/update-race.dto';

@Controller('races')
export class RacesController {
  /**
   * Controller responsible for handling race-related requests.
   * @param racesService - The service for managing races.
   * @param competitionsService - The service for managing competitions.
   * @param circuitsService - The service for managing circuits.
   */
  constructor(
    private readonly racesService: RacesService,
    private readonly competitionsService: CompetitionsService,
    private readonly circuitsService: CircuitsService,
  ) {}

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getRaces(@Query() query: GetRacesDto): Promise<RaceEntity[]> {
    /**
     * Retrieves a list of races based on the provided query parameters.
     *
     * @param query - The query parameters for filtering and sorting the races.
     * @returns A promise that resolves to an array of RaceEntity objects representing the races.
     */

    const {
      includeCompetition,
      includeCircuit,
      includeFastestLap,
      skip,
      take,
      season,
      seasonBefore,
      seasonAfter,
      type,
      status,
      distance,
      distanceLessThan,
      distanceMoreThan,
      date,
      dateBefore,
      dateAfter,
      sortBy,
      sortOrder,
    } = query;

    const raceSeason =
      seasonBefore || seasonAfter
        ? {
            ...(seasonBefore && { lt: seasonBefore }),
            ...(seasonAfter && { gt: seasonAfter }),
          }
        : season;

    const raceDistance =
      distanceLessThan || distanceMoreThan
        ? {
            ...(distanceLessThan && { lt: distanceLessThan }),
            ...(distanceMoreThan && { gt: distanceMoreThan }),
          }
        : distance;

    const raceDate =
      dateBefore || dateAfter
        ? {
            ...(dateBefore && { lt: dateBefore }),
            ...(dateAfter && { gt: dateAfter }),
          }
        : date;

    const filters = {
      ...(type && { type: type }),
      ...(status && { status: status }),
      ...(raceSeason && { season: raceSeason }),
      ...(raceDistance && { distance: raceDistance }),
      ...(raceDate && { date: raceDate }),
    };

    const order = sortBy
      ? {
          ...(sortBy && {
            [sortBy]: sortOrder,
          }),
        }
      : undefined;

    const includeLap = includeFastestLap
      ? {
          ...(includeFastestLap && {
            include: {
              driver: true,
            },
          }),
        }
      : includeFastestLap;

    const races = await this.racesService.findMany({
      skip: skip,
      take: take,
      where: filters,
      orderBy: order,
      include: {
        competition: includeCompetition,
        circuit: includeCircuit,
        fastestLap: includeLap,
      },
    });

    return races.map((race) => new RaceEntity(race));
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(':raceID')
  async getRaceById(
    @Param() params: GetRaceParams,
    @Query() query: GetRaceDto,
  ): Promise<RaceEntity> {
    const { raceID } = params;
    const { includeCompetition, includeCircuit, includeFastestLap } = query;

    const race = await this.racesService.findOne({
      where: {
        id: raceID,
      },
      include: {
        competition: includeCompetition,
        circuit: includeCircuit,
        fastestLap: {
          include: {
            driver: includeFastestLap,
          },
        },
      },
    });
    if (!race) {
      throw new NotFoundException(
        `No race was found with the specified ID ${raceID}.`,
      );
    }

    return new RaceEntity(race);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createRace(@Body() createRaceDto: CreateRaceDto): Promise<RaceEntity> {
    const { competitionID, circuitID, fastestLap, laps, ...rest } =
      createRaceDto;

    const competition = await this.competitionsService.findOne({
      where: {
        id: competitionID,
      },
    });
    if (!competition)
      throw new NotFoundException(
        `No competition was found matching the specified competition ID ${competitionID}.`,
      );

    const circuit = await this.circuitsService.findOne({
      where: {
        id: circuitID,
      },
    });
    if (!circuit)
      throw new NotFoundException(
        `No circuit was found matching the specified circuit ID ${circuitID}.`,
      );

    const createdRace = await this.racesService.create({
      laps: <Prisma.JsonObject>(<unknown>laps),
      competition: {
        connect: {
          id: competitionID,
        },
      },
      circuit: {
        connect: {
          id: circuitID,
        },
      },
      fastestLap: {
        create: {
          driverID: fastestLap.driverID as number,
          time: fastestLap.time as string,
        },
      },
      ...rest,
    });

    return new RaceEntity(createdRace);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(':raceID')
  async updateRace(
    @Param() params: GetRaceParams,
    @Body() updateRaceDto: UpdateRaceDto,
  ): Promise<RaceEntity> {
    const { raceID } = params;

    const { laps, fastestLap, ...rest } = updateRaceDto;
    const race = await this.racesService.update({
      data: {
        laps: laps as unknown as Prisma.JsonObject,
        fastestLap: fastestLap as unknown as Prisma.JsonObject,
        ...rest,
      },
      where: {
        id: raceID,
      },
    });

    if (!race) {
      throw new NotFoundException(
        `No race was found with the specified ID ${raceID}.`,
      );
    }

    return new RaceEntity(race);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(':raceID')
  async deleteRace(@Param() params: GetRaceParams): Promise<RaceEntity> {
    const { raceID } = params;

    const race = await this.racesService.remove({
      id: raceID,
    });

    if (!race) {
      throw new NotFoundException(
        `No race was found with the specified ID ${raceID}.`,
      );
    }

    return new RaceEntity(race);
  }
}
