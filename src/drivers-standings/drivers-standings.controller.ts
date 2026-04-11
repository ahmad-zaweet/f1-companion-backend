import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  InternalServerErrorException,
  Logger,
  LoggerService,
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
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger"
import { DriversService } from "src/drivers/drivers.service"
import { TeamsService } from "src/teams/teams.service"
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import { DriverStandings, Role } from "@/generated/prisma/client"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "../_types/Responses"
import { AuthenticatedGuard } from "../auth/auth-guards/authenticated.guard"
import { Roles } from "../auth/roles.decorator"
import { RolesGuard } from "../auth/roles.guard"
import { DriversStandingsService } from "./drivers-standings.service"
import { CreateDriversStandingDto } from "./dto/create-drivers-standing.dto"
import { GetDriversStandingsDto } from "./dto/get-drivers-standings.dto"
import { GetDriverStandingInSpecifiedSeasonParams } from "./dto/params/get-driver-standing-in-specified-season.params"
import { UpdateDriversStandingDto } from "./dto/update-drivers-standing.dto"
import { DriversStandingEntity } from "./entities/drivers-standing.entity"

@ApiCookieAuth()
@ApiTags("Drivers Standings")
@Controller("drivers-standings")
/**
 * Controller for managing drivers standings.
 *
 * @description This controller is responsible for handling all the requests related to drivers standings.
 */
export class DriversStandingsController {
  constructor(
    private readonly driversStandingsService: DriversStandingsService,
    private readonly driversService: DriversService,
    private readonly teamsService: TeamsService,
    @Inject(Logger)
    private readonly loggerService: LoggerService,
  ) {}

  /**
   * Create a new driver standing.
   *
   * @description This endpoint is for creating a new driver standing for a specified season. This is a protected endpoint and requires the user to be authenticated and have the `ADMIN` role.
   *
   * @param {CreateDriversStandingDto} createDriversStandingDto - The data for creating the new driver standing.
   *
   * @returns {Promise<DriversStandingEntity>} - The newly created driver standing.
   *
   * @throws {NotFoundException} - If the specified driver or team was not found.
   * @throws {InternalServerErrorException} - If an error occurs during the creation process.
   */
  @ApiOperation({
    summary: "Create a new driver standing",
    description:
      "This endpoint is for creating a new driver standing for a specified season.",
  })
  @ApiCreatedResponse({
    description: "The driver standing has been successfully created.",
    type: DriversStandingEntity,
  })
  @ApiNotFoundResponse({
    description: "The specified driver or team was not found.",
    type: NotFoundResponse,
  })
  @ApiForbiddenResponse({
    description: "The user is not authorized to perform this action.",
    type: ForbiddenResponse,
  })
  @ApiInternalServerErrorResponse({
    description: "An internal server error occurred.",
    type: InternalServerErrorResponse,
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async create(
    @Body() createDriversStandingDto: CreateDriversStandingDto,
  ): Promise<DriversStandingEntity> {
    const { driverID, teamID, ...rest } = createDriversStandingDto

    try {
      const driver = await this.driversService.findOne({
        where: {
          id: driverID,
        },
      })

      if (!driver) {
        throw new NotFoundException(
          `No driver was found with the specified driver ID '${driverID}'.`,
        )
      }

      const team = await this.teamsService.findOne({
        id: teamID,
      })

      if (!team) {
        throw new NotFoundException(
          `No team was found with the specified team ID '${teamID}'.`,
        )
      }
      return new DriversStandingEntity(
        await this.driversStandingsService.create({
          driver: {
            connect: {
              id: driver.id,
            },
          },
          team: {
            connect: {
              id: team.id,
            },
          },
          ...rest,
        }),
      )
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.loggerService.error(
        "An error occurred during the creation of a driver standing.",
        error,
      )
      throw new InternalServerErrorException(
        "An error occurred during the creation of a driver standing.",
      )
    }
  }

  /**
   * Get all driver standings.
   *
   * @description This endpoint is for retrieving all driver standings. It is a protected endpoint and requires the user to be authenticated.
   *
   * @param {GetDriversStandingsDto} query - The query parameters for filtering and sorting the results.
   *
   * @returns {Promise<DriversStandingEntity[]>} - An array of driver standings.
   *
   * @throws {InternalServerErrorException} - If an error occurs while retrieving the driver standings.
   */
  @ApiOperation({
    summary: "Get all driver standings",
    description: "This endpoint is for retrieving all driver standings.",
  })
  @ApiPaginatedResponse(DriversStandingEntity)
  @ApiForbiddenResponse({
    description: "The user is not authorized to perform this action.",
    type: ForbiddenResponse,
  })
  @ApiInternalServerErrorResponse({
    description: "An internal server error occurred.",
    type: InternalServerErrorResponse,
  })
  @ApiQuery({
    name: "season",
    required: false,
    type: Number,
    description: "The season to filter by.",
  })
  @ApiQuery({
    name: "position",
    required: false,
    type: Number,
    description: "The position to filter by.",
  })
  @ApiQuery({
    name: "points",
    required: false,
    type: Number,
    description: "The points to filter by.",
  })
  @ApiQuery({
    name: "wins",
    required: false,
    type: Number,
    description: "The number of wins to filter by.",
  })
  @ApiQuery({
    name: "sortBy",
    required: false,
    type: String,
    description: "The field to sort by.",
  })
  @ApiQuery({
    name: "includeDriver",
    required: false,
    type: Boolean,
    description:
      "A boolean flag that specifies whether the related driver details to be included in the response or not.",
  })
  @ApiQuery({
    name: "includeTeam",
    required: false,
    type: Boolean,
    description:
      "A boolean flag that specifies whether the related team details to be included in the response or not.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getDriversStandings(
    @Query() query: GetDriversStandingsDto,
  ): Promise<PaginatedResponseDto<DriversStandingEntity>> {
    try {
      const {
        skip,
        take,
        season,
        position,
        points,
        wins,
        sortBy,
        sortOrder,
        includeDriver,
        includeTeam,
      } = query

      const filters = {
        ...(season && { season }),
        ...(position && { position }),
        ...(points && { points }),
        ...(wins && { wins }),
      }

      const orderBy = sortBy
        ? {
            [sortBy]: sortOrder,
          }
        : undefined

      return await paginate<DriverStandings, DriversStandingEntity>(
        {
          skip,
          take,
          findMany: () =>
            this.driversStandingsService.findMany({
              skip,
              take,
              where: filters,
              orderBy,
              include: {
                driver: includeDriver,
                team: includeTeam,
              },
            }),
          count: () => this.driversStandingsService.count({ where: filters }),
        },
        (ds) => new DriversStandingEntity(ds),
      )
    } catch (error) {
      this.loggerService.error(
        "An error occurred while retrieving driver standings.",
        error,
      )
      throw new InternalServerErrorException(
        "An error occurred while retrieving driver standings.",
      )
    }
  }

  /**
   * Get a driver standing by season and driver ID.
   *
   * @description This endpoint is for retrieving a driver standing for a specified season and driver ID. It is a protected endpoint and requires the user to be authenticated.
   *
   * @param {GetDriverStandingInSpecifiedSeasonParams} params - The parameters for the request.
   * @param {GetDriversStandingsDto} query - The query parameters for the request.
   *
   * @returns {Promise<DriversStandingEntity>} - The driver standing for the specified season and driver ID.
   *
   * @throws {NotFoundException} - If the specified driver standing was not found.
   * @throws {InternalServerErrorException} - If an error occurs while retrieving the driver standing.
   *
   */
  @ApiOperation({
    summary: "Get a driver standing by season and driver ID",
    description:
      "This endpoint is for retrieving a driver standing for a specified season and driver ID.",
  })
  @ApiOkResponse({
    description: "The driver standing has been successfully retrieved.",
    type: DriversStandingEntity,
  })
  @ApiNotFoundResponse({
    description: "The specified driver standing was not found.",
    type: NotFoundResponse,
  })
  @ApiForbiddenResponse({
    description: "The user is not authorized to perform this action.",
    type: ForbiddenResponse,
  })
  @ApiInternalServerErrorResponse({
    description: "An internal server error occurred.",
    type: InternalServerErrorResponse,
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    description: "The season of the driver standing.",
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    description: "The ID of the driver.",
  })
  @ApiQuery({
    name: "includeDriver",
    required: false,
    type: Boolean,
    description:
      "A boolean flag that specifies whether the related driver details to be included in the response or not.",
  })
  @ApiQuery({
    name: "includeTeam",
    required: false,
    type: Boolean,
    description:
      "A boolean flag that specifies whether the related team details to be included in the response or not.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":season/:driverID")
  async getDriverStandingBySeasonAndDriverID(
    @Param() { driverID, season }: GetDriverStandingInSpecifiedSeasonParams,
    @Query() { includeDriver, includeTeam }: GetDriversStandingsDto,
  ): Promise<DriversStandingEntity> {
    try {
      const driversStandingInSpecifiedSeason =
        await this.driversStandingsService.findOne({
          where: {
            driverID_season: {
              driverID: driverID,
              season: season,
            },
          },
          include: {
            driver: includeDriver,
            team: includeTeam,
          },
        })

      if (!driversStandingInSpecifiedSeason) {
        throw new NotFoundException(
          `No driver's standing result was found with the specified driver ID '${driverID}' in the season '${season}'.`,
        )
      }
      return new DriversStandingEntity(driversStandingInSpecifiedSeason)
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.loggerService.error(
        "An error occurred while retrieving a driver standing.",
        error,
      )
      throw new InternalServerErrorException(
        "An error occurred while retrieving a driver standing.",
      )
    }
  }

  /**
   * Update a driver standing.
   *
   * @description This endpoint is for updating a driver standing. It is a protected endpoint and requires the user to be authenticated and have the `ADMIN` role.
   *
   * @param {GetDriverStandingInSpecifiedSeasonParams} params - The parameters for the request.
   * @param {UpdateDriversStandingDto} updateDriversStandingDto - The data to update the driver standing with.
   *
   * @returns {Promise<DriversStandingEntity>} - The updated driver standing.
   *
   * @throws {NotFoundException} - If the specified driver standing was not found.
   * @throws {InternalServerErrorException} - If an error occurs during the update process.
   */
  @ApiOperation({
    summary: "Update a driver standing",
    description: "This endpoint is for updating a driver standing.",
  })
  @ApiOkResponse({
    description: "The driver standing has been successfully updated.",
    type: DriversStandingEntity,
  })
  @ApiNotFoundResponse({
    description: "The specified driver standing was not found.",
    type: NotFoundResponse,
  })
  @ApiForbiddenResponse({
    description: "The user is not authorized to perform this action.",
    type: ForbiddenResponse,
  })
  @ApiInternalServerErrorResponse({
    description: "An internal server error occurred.",
    type: InternalServerErrorResponse,
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    description: "The season of the driver standing.",
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    description: "The ID of the driver.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":season/:driverID")
  async update(
    @Param() { driverID, season }: GetDriverStandingInSpecifiedSeasonParams,
    @Body() updateDriversStandingDto: UpdateDriversStandingDto,
  ): Promise<DriversStandingEntity> {
    try {
      const standing = await this.driversStandingsService.update({
        where: {
          driverID_season: {
            driverID: driverID,
            season: season,
          },
        },
        data: updateDriversStandingDto,
      })
      if (!standing) {
        throw new NotFoundException(
          `No driver's standing result was found with the specified driver ID '${driverID}' in the season '${season}'.`,
        )
      }
      return new DriversStandingEntity(standing)
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.loggerService.error(
        "An error occurred while updating a driver standing.",
        error,
      )
      throw new InternalServerErrorException(
        "An error occurred while updating a driver standing.",
      )
    }
  }

  /**
   * Delete a driver standing.
   *
   * @description This endpoint is for deleting a driver standing. It is a protected endpoint and requires the user to be authenticated and have the `ADMIN` role.
   *
   * @param {GetDriverStandingInSpecifiedSeasonParams} params - The parameters for the request.
   *
   * @returns {Promise<DriversStandingEntity>} - The deleted driver standing.
   *
   * @throws {NotFoundException} - If the specified driver standing was not found.
   * @throws {InternalServerErrorException} - If an error occurs during the deletion process.
   */
  @ApiOperation({
    summary: "Delete a driver standing",
    description: "This endpoint is for deleting a driver standing.",
  })
  @ApiOkResponse({
    description: "The driver standing has been successfully deleted.",
    type: DriversStandingEntity,
  })
  @ApiNotFoundResponse({
    description: "The specified driver standing was not found.",
    type: NotFoundResponse,
  })
  @ApiForbiddenResponse({
    description: "The user is not authorized to perform this action.",
    type: ForbiddenResponse,
  })
  @ApiInternalServerErrorResponse({
    description: "An internal server error occurred.",
    type: InternalServerErrorResponse,
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    description: "The season of the driver standing.",
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    description: "The ID of the driver.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":season/:driverID")
  async remove(
    @Param() { driverID, season }: GetDriverStandingInSpecifiedSeasonParams,
  ): Promise<DriversStandingEntity> {
    try {
      const standing = await this.driversStandingsService.remove({
        where: {
          driverID_season: {
            driverID: driverID,
            season: season,
          },
        },
      })

      if (!standing) {
        throw new NotFoundException(
          `No driver's standing result was found with the specified driver ID '${driverID}' in the season '${season}'.`,
        )
      }
      return new DriversStandingEntity(standing)
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }
      this.loggerService.error(
        "An error occurred while deleting a driver standing.",
        error,
      )
      throw new InternalServerErrorException(
        "An error occurred while deleting a driver standing.",
      )
    }
  }
}
