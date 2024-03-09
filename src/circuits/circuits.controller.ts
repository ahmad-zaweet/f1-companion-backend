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
import { Prisma, Role } from '@prisma/client';

import { AuthenticatedGuard } from '../auth/auth-guards/authenticated.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

import { CircuitsService } from './circuits.service';
import { CompetitionsService } from '../competitions/competitions.service';
import { CreateCircuitDto } from './dto/create-circuit.dto';
import { GetCircuitDto } from './dto/get-circuit.dto';
import { GetCircuitsDto } from './dto/get-circuits.dto';
import { GetCircuitParams } from './dto/params/get-circuit.params';
import { CircuitEntity } from './entities/circuit.entity';
import { UpdateCircuitDto } from './dto/update-circuit.dto';

@Controller('circuits')
export class CircuitsController {
  constructor(
    private readonly circuitsService: CircuitsService,
    private readonly competitionsService: CompetitionsService,
  ) {}

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getCircuits(@Query() query: GetCircuitsDto): Promise<CircuitEntity[]> {
    const {
      includeCompetition,
      skip,
      take,
      name,
      firstGrandPrix,
      firstGrandPrixBefore,
      firstGrandPrixAfter,
      laps,
      lapsLessThan,
      lapsMoreThan,
    } = query;

    const firstGP =
      firstGrandPrixBefore || firstGrandPrixAfter
        ? {
            ...(firstGrandPrixBefore && { lt: firstGrandPrixBefore }),
            ...(firstGrandPrixAfter && { gt: firstGrandPrixAfter }),
          }
        : firstGrandPrix;

    const numberOfLaps =
      lapsLessThan || lapsMoreThan
        ? {
            ...(lapsLessThan && { lt: lapsLessThan }),
            ...(lapsMoreThan && { gt: lapsMoreThan }),
          }
        : laps;

    const filters = {
      ...(name && { name: { contains: name } }),
      ...(firstGP && { firstGrandPrix: firstGP }),
      ...(numberOfLaps && { laps: numberOfLaps }),
    };
    const circuits = await this.circuitsService.findMany({
      skip: skip,
      take: take,
      where: filters,
      include: {
        competition: includeCompetition,
      },
    });

    return circuits.map((circuit) => new CircuitEntity(circuit));
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(':circuitID')
  async getCircuitByID(
    @Param() params: GetCircuitParams,
    @Query() query: GetCircuitDto,
  ): Promise<CircuitEntity> {
    const { circuitID } = params;
    const { includeCompetition } = query;

    const circuit = await this.circuitsService.findOne({
      where: {
        id: circuitID,
      },
      include: {
        competition: includeCompetition,
      },
    });

    if (!circuit) {
      throw new NotFoundException(
        `No circuit was found with the specified ID ${circuitID}.`,
      );
    }
    return new CircuitEntity(circuit);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async create(
    @Body() createCircuitDto: CreateCircuitDto,
  ): Promise<CircuitEntity> {
    const { competitionID, lapRecord, ...rest } = createCircuitDto;

    const competition = await this.competitionsService.findOne({
      where: {
        id: competitionID,
      },
    });

    if (!competition) {
      throw new NotFoundException(
        `No competition was found with the specified competition ID '${competitionID}'.`,
      );
    }
    return new CircuitEntity(
      await this.circuitsService.create({
        competition: {
          connect: {
            id: competition.id,
          },
        },
        lapRecord: <Prisma.JsonObject>(<unknown>lapRecord),
        ...rest,
      }),
    );
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(':circuitID')
  async updateCircuit(
    @Param() params: GetCircuitParams,
    @Body() updateCircuitDto: UpdateCircuitDto,
  ): Promise<CircuitEntity> {
    const { circuitID } = params;

    const { lapRecord, ...rest } = updateCircuitDto;

    const circuit = await this.circuitsService.update({
      data: {
        lapRecord: <Prisma.JsonObject>(<unknown>lapRecord),
        ...rest,
      },
      where: { id: circuitID },
    });

    if (!circuit)
      throw new NotFoundException(
        `No circuit was with the specified ID ${circuitID}.`,
      );

    return new CircuitEntity(circuit);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(':circuitID')
  async deleteCircuit(
    @Param() params: GetCircuitParams,
  ): Promise<CircuitEntity> {
    const { circuitID } = params;
    const circuit = await this.circuitsService.remove({
      where: {
        id: circuitID,
      },
    });

    if (!circuit)
      throw new NotFoundException(
        `No circuit was with the specified ID ${circuitID}.`,
      );

    return new CircuitEntity(circuit);
  }
}
