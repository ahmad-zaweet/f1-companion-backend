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
} from "@nestjs/common"
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "@/_types/Responses"
import { AuthenticatedGuard } from "@/auth/auth-guards/authenticated.guard"
import { Roles } from "@/auth/roles.decorator"
import { RolesGuard } from "@/auth/roles.guard"
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import { DriversService } from "@/drivers/drivers.service"
import { CreateDriverDto } from "@/drivers/dto/create-driver.dto"
import { GetDriversDto } from "@/drivers/dto/get-drivers.dto"
import { GetDriverParams } from "@/drivers/dto/params/get-driver.params"
import { UpdateDriverDto } from "@/drivers/dto/update-driver.dto"
import { DriverEntity } from "@/drivers/entities/driver.entity"
import { DriverWithNationalityAndCountry } from "@/drivers/types/driver-with-nationality-and-country"
import { Driver, Prisma, Role } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"

@ApiTags("Drivers")
@ApiCookieAuth()
@Controller("drivers")
/**
 * Controller for managing drivers.
 *
 * @description
 * This controller is repoonsible for handling HTTP requests related to drivers.
 */
export class DriversController {
  /**
   * Constructs a new instance of the DriversController class.
   *
   * @param {DriversService} driversService  - The DriversService instance used for handling driver-related operations.
   * @param {PrismaService} prismaService  - The PrismaService instance used for handling operations to related Prisma models that part of the relations to the driver model.
   */
  constructor(
    private readonly driversService: DriversService,
    private readonly prismaService: PrismaService,
  ) {}

  /**
   * Creates a new Driver.
   * Validates country and nationality existence before creation.
   *
   * @description
   * This endpoint allows for the creation of a driver with the provided data.
   * This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param  {CreateDriverDto} createDriverDto - Data for creating the driver.
   * @returns {Promise<DriverEntity>} - The created driver entity.
   */
  @ApiOperation({
    summary: "Create a new driver (Admin only)",
    description:
      "This endpoint allows for the creation of a new driver with the provided data. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiCreatedResponse({
    type: DriverEntity,
    description: "The created driver with the provided data.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated or does not have the required role.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no nationality matching the specified nationality ID or no country matching the specified country ID that the driver to be related to exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createDriver(
    @Body() createDriverDto: CreateDriverDto,
  ): Promise<DriverEntity> {
    const { nationalityID, countryID, highestRaceFinish, ...rest } =
      createDriverDto

    const country = await this.prismaService.client.country.findUnique({
      where: { id: countryID },
    })
    if (!country) {
      throw new NotFoundException(
        `No country was found with the specified country ID '${countryID}'.`,
      )
    }

    const nationality = await this.prismaService.client.nationality.findUnique({
      where: { id: nationalityID },
    })
    if (!nationality) {
      throw new NotFoundException(
        `No nationality was found with the specified nationality ID '${nationalityID}'.`,
      )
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
    })

    ;(<DriverWithNationalityAndCountry>createdDriver).country = country
    ;(<DriverWithNationalityAndCountry>createdDriver).nationality = nationality

    return new DriverEntity(createdDriver)
  }

  /**
   * Retrieves a list of drivers based on query filters and sorting.
   *
   * @param query - Filtering and pagination parameters.
   * @returns {Promise<DriverEntity[]>} - An array of driver entities.
   */
  @ApiOperation({ summary: "Get all drivers with optional filtering" })
  @ApiPaginatedResponse(DriverEntity)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getDrivers(
    @Query() query: GetDriversDto,
  ): Promise<PaginatedResponseDto<DriverEntity>> {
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
      includeCountry,
      includeNationality,
      includeTeams,
      includeRaceFastestLaps,
      includeDriverStandings,
    } = query

    const grandsPrixEntries =
      grandsPrixEnteredLessThan || grandsPrixEnteredMoreThan
        ? {
            ...(grandsPrixEnteredLessThan && { lt: grandsPrixEnteredLessThan }),
            ...(grandsPrixEnteredMoreThan && { gt: grandsPrixEnteredMoreThan }),
          }
        : grandsPrixEntered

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
        : worldChampionships

    const numberOfPodiums =
      podiumsLessThan || podiumsMoreThan
        ? {
            ...(podiumsLessThan && { lt: podiumsLessThan }),
            ...(podiumsMoreThan && { gt: podiumsMoreThan }),
          }
        : podiums

    const points =
      careerPointsLessThan || careerPointsMoreThan
        ? {
            ...(careerPointsLessThan && { lt: careerPointsLessThan }),
            ...(careerPointsMoreThan && { gt: careerPointsMoreThan }),
          }
        : careerPoints

    const filters = {
      ...(name && { name: { contains: name } }),
      ...(grandsPrixEntries && { grandsPrixEntered: grandsPrixEntries }),
      ...(championships && { worldChampionships: championships }),
      ...(numberOfPodiums && { podiums: numberOfPodiums }),
      ...(points && { careerPoints: points }),
    }

    const order = sortBy
      ? {
          ...(sortBy && {
            [sortBy]: sortOrder,
          }),
        }
      : undefined

    const drivers = await paginate<Driver, DriverEntity>(
      {
        skip,
        take,
        findMany: () =>
          this.driversService.findMany({
            skip,
            take,
            where: filters,
            orderBy: order,
            include: {
              country: includeCountry,
              nationality: includeNationality,
              teams: includeTeams,
              raceFastestLaps: includeRaceFastestLaps,
              driverStandings: includeDriverStandings,
            },
          }),
        count: () => this.driversService.count({ where: filters }),
      },
      (driver) => new DriverEntity(driver),
    )

    return drivers
  }

  /**
   * Retrieves a single driver by their unique ID.
   *
   * @param params - Contains the driverID.
   * @returns {Promise<DriverEntity>} - The driver entity.
   */
  @ApiOperation({ summary: "Get a driver by ID" })
  @ApiOkResponse({ type: DriverEntity })
  @ApiNotFoundResponse({ description: "Driver not found." })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":driverID")
  async getDriverByID(@Param() params: GetDriverParams): Promise<DriverEntity> {
    const { driverID } = params

    const driver = await this.driversService.findOne({
      where: {
        id: driverID,
      },
      include: {
        country: true,
        nationality: true,
      },
    })

    if (!driver)
      throw new NotFoundException(
        `No driver was with the specified ID ${driverID}.`,
      )

    return new DriverEntity(driver)
  }

  /**
   * Updates an existing driver's information.
   *
   * @param params - Contains the driverID.
   * @param updateDriverDto - The data to update.
   * @returns {Promise<DriverEntity>} - The updated driver entity.
   */
  @ApiOperation({ summary: "Update a driver (Admin only)" })
  @ApiOkResponse({ type: DriverEntity })
  @ApiNotFoundResponse({ description: "Driver not found." })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":driverID")
  async updateDriver(
    @Param() params: GetDriverParams,
    @Body() updateDriverDto: UpdateDriverDto,
  ): Promise<DriverEntity> {
    const { driverID } = params
    const { highestRaceFinish, ...rest } = updateDriverDto

    const driver = await this.driversService.update({
      data: {
        highestRaceFinish: <Prisma.JsonObject>(<unknown>highestRaceFinish),
        ...rest,
      },
      where: {
        id: driverID,
      },
    })
    if (!driver)
      throw new NotFoundException(
        `No driver was with the specified ID ${driverID}.`,
      )

    return new DriverEntity(driver)
  }

  /**
   * Deletes a driver from the database.
   *
   * @param params - Contains the driverID.
   * @returns {Promise<DriverEntity>} - The deleted driver entity.
   */
  @ApiOperation({ summary: "Delete a driver (Admin only)" })
  @ApiOkResponse({ type: DriverEntity })
  @ApiNotFoundResponse({ description: "Driver not found." })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":driverID")
  async deleteDriver(@Param() params: GetDriverParams): Promise<DriverEntity> {
    const { driverID } = params

    const driver = await this.driversService.remove({ id: driverID })

    if (!driver)
      throw new NotFoundException(
        `No driver was with the specified ID ${driverID}.`,
      )

    return new DriverEntity(driver)
  }
}
