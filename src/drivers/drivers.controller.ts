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
import { PrismaService } from 'nestjs-prisma';

import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { GetDriverParams } from './dto/params/get-driver.params';
import { DriverEntity } from './entities/driver.entity';
import { AuthenticatedGuard } from '../auth/auth-guards/authenticated.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { DriverWithNationalityAndCountry } from './types/driver-with-nationality-and-country';
import { GetDriversDto } from './dto/get-drivers.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';

@Controller('drivers')
export class DriversController {
  constructor(
    private readonly driversService: DriversService,
    private readonly prismaService: PrismaService,
  ) {}

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createDriver(
    @Body() createDriverDto: CreateDriverDto,
  ): Promise<DriverEntity> {
    const { nationalityID, countryID, highestRaceFinish, ...rest } =
      createDriverDto;

    const country = await this.prismaService.country.findUnique({
      where: { id: countryID },
    });
    if (!country) {
      throw new NotFoundException(
        `No country was found with the specified country ID '${countryID}'.`,
      );
    }

    const nationality = await this.prismaService.nationality.findUnique({
      where: { id: nationalityID },
    });
    if (!nationality) {
      throw new NotFoundException(
        `No nationality was found with the specified nationality ID '${nationalityID}'.`,
      );
    }

    const createdDriver = await this.driversService.create({
      highestRaceFinish: <Prisma.JsonObject>(<unknown>highestRaceFinish),
      nationality: {
        connect: {
          id: nationalityID,
        },
      },
      country: {
        connect: {
          id: countryID,
        },
      },
      ...rest,
    });

    (<DriverWithNationalityAndCountry>createdDriver).country = country;
    (<DriverWithNationalityAndCountry>createdDriver).nationality = nationality;

    return new DriverEntity(createdDriver);
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getDrivers(@Query() query: GetDriversDto): Promise<DriverEntity[]> {
    const {
      skip,
      take,
      name,
      grandsPrixEntered,
      grandsPrixEnteredLessThan,
      grandsPrixEnteredMoreThan,
      worldChampionships,
      worldChampionshipsLessThan,
      worldChampionshipsMoreThan,
      podiums,
      podiumsLessThan,
      podiumsMoreThan,
      careerPoints,
      careerPointsLessThan,
      careerPointsMoreThan,
      sortBy,
      sortOrder,
    } = query;

    const grandsPrixEntries =
      grandsPrixEnteredLessThan || grandsPrixEnteredMoreThan
        ? {
            ...(grandsPrixEnteredLessThan && { lt: grandsPrixEnteredLessThan }),
            ...(grandsPrixEnteredMoreThan && { gt: grandsPrixEnteredMoreThan }),
          }
        : grandsPrixEntered;

    const championships =
      worldChampionshipsLessThan || worldChampionshipsMoreThan
        ? {
            ...(worldChampionshipsLessThan && {
              lt: worldChampionshipsLessThan,
            }),
            ...(worldChampionshipsMoreThan && {
              gt: worldChampionshipsMoreThan,
            }),
          }
        : worldChampionships;

    const numberOfPodiums =
      podiumsLessThan || podiumsMoreThan
        ? {
            ...(podiumsLessThan && { lt: podiumsLessThan }),
            ...(podiumsMoreThan && { gt: podiumsMoreThan }),
          }
        : podiums;

    const points =
      careerPointsLessThan || careerPointsMoreThan
        ? {
            ...(careerPointsLessThan && { lt: careerPointsLessThan }),
            ...(careerPointsMoreThan && { gt: careerPointsMoreThan }),
          }
        : careerPoints;

    const filters = {
      ...(name && { name: { contains: name } }),
      ...(grandsPrixEntries && { grandsPrixEntered: grandsPrixEntries }),
      ...(championships && { worldChampionships: championships }),
      ...(numberOfPodiums && { podiums: numberOfPodiums }),
      ...(points && { careerPoints: points }),
    };

    const order = sortBy
      ? {
          ...(sortBy && {
            [sortBy]: sortOrder,
          }),
        }
      : undefined;

    const drivers = await this.driversService.findMany({
      skip: skip,
      take: take,
      where: filters,
      orderBy: order,
      include: {
        country: true,
        nationality: true,
      },
    });

    return drivers.map((driver) => new DriverEntity(driver));
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(':driverID')
  async getDriverByID(@Param() params: GetDriverParams): Promise<DriverEntity> {
    const { driverID } = params;

    const driver = await this.driversService.findOne({
      where: {
        id: driverID,
      },
      include: {
        country: true,
        nationality: true,
      },
    });

    if (!driver)
      throw new NotFoundException(
        `No driver was with the specified ID ${driverID}.`,
      );

    return new DriverEntity(driver);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(':driverID')
  async updateDriver(
    @Param() params: GetDriverParams,
    @Body() updateDriverDto: UpdateDriverDto,
  ): Promise<DriverEntity> {
    const { driverID } = params;
    const { highestRaceFinish, ...rest } = updateDriverDto;

    const driver = await this.driversService.update({
      data: {
        highestRaceFinish: <Prisma.JsonObject>(<unknown>highestRaceFinish),
        ...rest,
      },
      where: {
        id: driverID,
      },
    });
    if (!driver)
      throw new NotFoundException(
        `No driver was with the specified ID ${driverID}.`,
      );

    return new DriverEntity(driver);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(':driverID')
  async deleteDriver(@Param() params: GetDriverParams): Promise<DriverEntity> {
    const { driverID } = params;

    const driver = await this.driversService.remove({ id: driverID });

    if (!driver)
      throw new NotFoundException(
        `No driver was with the specified ID ${driverID}.`,
      );

    return new DriverEntity(driver);
  }
}
