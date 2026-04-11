import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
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
  ApiTags,
} from "@nestjs/swagger"
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import {
  Driver,
  Role,
  Team,
  TeamDriversLineup,
} from "@/generated/prisma/client"
import { CURRENT_YEAR } from "../_consts/constants"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "../_types/Responses"
import { AuthenticatedGuard } from "../auth/auth-guards/authenticated.guard"
import { Roles } from "../auth/roles.decorator"
import { RolesGuard } from "../auth/roles.guard"
import { DriversService } from "../drivers/drivers.service"
import { TeamsService } from "../teams/teams.service"
import { CreateTeamsDriversLineupBodyDto } from "./dto/create-teams-drivers-lineup.body.dto"
import { GetTeamDriverInSpecificSeasonQueryDto } from "./dto/get-team-driver-in-specific-season.query.dto"
import { GetTeamsDriversLineupQueryDto } from "./dto/get-teams-drivers-lineup.query.dto"
import { GetTeamDriverLineupInSpecificSeasonParams } from "./dto/params/get-team-driver-lineup-in-specific-season.params"
import { UpdateTeamsDriversLineupBodyDto } from "./dto/update-teams-drivers-lineup.body.dto"
import { TeamDriversLineupEntity } from "./entities/team-drivers-lineup.entity"
import { TeamsDriversLineupsService } from "./teams-drivers-lineups.service"

@ApiCookieAuth()
@ApiTags("Teams Drivers Lineups")
@Controller("teams-drivers-lineups")

/**
 * Controller for managing teams drivers lineups.
 *
 * @description
 * This controller is responsible for handling HTTP requests related to teams drivers lineups.
 *
 */
export class TeamsDriversLineupsController {
  /**
   * Creates a new instance of the TeamsDriversLineupsController class.
   *
   * @param teamsDriversLineupsService {TeamsDriversLineupsService} - The service responsible for handling teams drivers lineups.
   * @param teamsService {TeamsService} - The service responsible for handling teams.
   * @param driversService {DriversService} - The service responsible for handling drivers.
   *
   */
  constructor(
    private readonly teamsDriversLineupsService: TeamsDriversLineupsService,
    private readonly teamsService: TeamsService,
    private readonly driversService: DriversService,
  ) {}

  /**
   * Retrieves teams drivers lineups based on the provided query parameters.
   *
   * @param query - The query parameters for filtering and sorting the teams drivers lineups.
   * @returns A promise that resolves to an array of `TeamDriversLineupEntity` objects representing the retrieved teams drivers lineups.
   * @throws {InternalServerErrorException} - If an error occurs while retrieving the teams drivers lineups.
   */
  @ApiOperation({
    summary:
      "Retrieves teams drivers lineups based on the provided query parameters.",
    description:
      "This endpoint allows to query teams drivers lineups with various filters such as `season`, `team`, and `driver` details. It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters. It is protected and requires authentication.",
  })
  @ApiPaginatedResponse(TeamDriversLineupEntity)
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getTeamsDriversLineups(
    @Query()
    query: GetTeamsDriversLineupQueryDto,
  ): Promise<PaginatedResponseDto<TeamDriversLineupEntity>> {
    const {
      includeTeam,
      includeDriver,
      skip,
      take,
      season,
      seasonBefore,
      seasonAfter,
      sortBy,
      sortOrder,
    } = query
    try {
      const driverLineupsSeason =
        seasonBefore || seasonAfter
          ? {
              ...(seasonBefore && { lt: seasonBefore }),
              ...(seasonAfter && { gt: seasonAfter }),
            }
          : season

      const filters = {
        ...(driverLineupsSeason && { season: driverLineupsSeason }),
      }

      return await paginate<TeamDriversLineup, TeamDriversLineupEntity>(
        {
          skip,
          take,
          findMany: () =>
            this.teamsDriversLineupsService.findMany({
              skip,
              take,
              where: filters,
              include: {
                driver: includeDriver,
                team: includeTeam,
              },
              orderBy: sortBy ? { [sortBy]: sortOrder } : undefined,
            }),
          count: () =>
            this.teamsDriversLineupsService.count({ where: filters }),
        },
        (lineup) => new TeamDriversLineupEntity(lineup),
      )
    } catch {
      throw new InternalServerErrorException(
        "An error occurred in retrieving Teams Drivers Lineups.",
      )
    }
  }

  @ApiOperation({
    summary: "Retrieves a specific team driver for a given season.",
    description:
      "Fetches a detailed view of a specific driver’s lineup within a team for a specified season. Supports the ability to include additional details about the team and the driver. This endpoint is useful for retrieving data about teams compositions in specific seasons. It is protected and requires authentication.",
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    description:
      "The year of the season to retrieve the team driver lineup for. This should be a four-digit year format.",
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: "teamID",
    required: true,
    type: Number,
    description:
      "The team unique identifier of the team driver lineup for the given season.",
    example: 5,
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    description:
      "The driver unique identifier of the team driver lineup for the given season.",
    example: 10,
  })
  @ApiOkResponse({
    type: TeamDriversLineupEntity,
    description:
      "The team driver lineup entity that matches the specified driver ID, team ID and season.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no team driver lineup matching the specified season ,team ID and driver ID exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":season/:teamID/:driverID")
  async getTeamDriverInSpecificSeason(
    @Param() params: GetTeamDriverLineupInSpecificSeasonParams,
    @Query() query: GetTeamDriverInSpecificSeasonQueryDto,
  ): Promise<TeamDriversLineupEntity> {
    const { driverID, teamID, season } = params
    const { includeTeam, includeDriver } = query
    let teamDriverLineupEntry: TeamDriversLineup | null = null

    try {
      teamDriverLineupEntry = await this.teamsDriversLineupsService.findOne({
        where: {
          driverID_teamID_season: {
            driverID: driverID,
            teamID: teamID,
            season: season,
          },
        },
        include: {
          team: includeTeam,
          driver: includeDriver,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        "An error occurred in retrieving Teams Driver Lineup.",
      )
    }

    if (!teamDriverLineupEntry) {
      throw new NotFoundException(
        `No driver was found with the specified ID ${driverID} for the team with ID ${teamID} in the season ${season}.`,
      )
    }

    return new TeamDriversLineupEntity(teamDriverLineupEntry)
  }

  /**
   * Creates a team driver for a specific season.
   *
   * This endpoint allows for the creation of a new team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with ADMIN roles and requires authentication.

   * @param {number} teamID - The unique identifier of the team.
   * @param {number} driverID - The unique identifier of the driver.
   * @param {number} season - The season for the team driver lineup.
   *
   * @returns {Promise<TeamDriversLineupEntity>} - A promise that resolves to the created team driver lineup for the specified season.
   *
   * @throws {ForbiddenResponse} A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.
   * @throws {NotFoundResponse} A JSON object containing the status code, error and the message of the Not Found (404) response in case no team matching the team ID or no driver matching the driver ID exists.
   * @throws {InternalServerErrorResponse} A JSON object containing the status code, error and the message of the Internal Error (500) response that is returned when an internal error occurred.
   */
  @ApiOperation({
    summary: "Creates a team driver for a specific season.",
    description:
      "This endpoint allows for the creation of a new team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiCreatedResponse({
    type: TeamDriversLineupEntity,
    description: "The created team driver lineup for the specified season.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no team matching the team ID or no driver matching the driver ID exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createTeamDriverInSpecificSeason(
    @Body() { teamID, driverID, season }: CreateTeamsDriversLineupBodyDto,
  ): Promise<TeamDriversLineupEntity> {
    let team: Team | null = null
    let driver: Driver | null = null
    let createdTeamDriverLineup: TeamDriversLineup | null = null
    try {
      team = await this.teamsService.findOne({
        id: teamID,
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred in fetching the team that ` +
          `matches the specified team ID ${teamID}.`,
      )
    }
    try {
      driver = await this.driversService.findOne({
        where: {
          id: driverID,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred in fetching the driver that ` +
          `matches the specified driver ID ${driverID}.`,
      )
    }
    if (!team) {
      throw new NotFoundException(
        `No team was found matching the specified team ID ${teamID}.`,
      )
    }
    if (!driver) {
      throw new NotFoundException(
        `No driver was found matching the specified driver ID ${driverID}.`,
      )
    }
    try {
      createdTeamDriverLineup = await this.teamsDriversLineupsService.create({
        team: {
          connect: {
            id: teamID,
          },
        },
        driver: {
          connect: {
            id: driverID,
          },
        },
        season: season,
      })
      return new TeamDriversLineupEntity(createdTeamDriverLineup)
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during creating the team driver lineup.`,
      )
    }
  }

  /**
   * Updates an existing team driver lineup for a specified season.
   *
   * This endpoint allows for updating an existing team-driver lineup entry for a specified season.
   * It requires the IDs of the team and the driver, along with the season year, and supports updating various details of the lineup.
   * This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param {number} season - The year of the season to update the team driver lineup for. This should be a four-digit year format.
   * @param {number} teamID - The team unique identifier of the team driver lineup for the given season.
   * @param {number} driverID - The driver unique identifier of the team driver lineup for the given season.
   * @param {UpdateTeamsDriversLineupBodyDto} updateTeamsDriversLineupBodyDto - The updated details of the team driver lineup.
   *
   * @returns {Promise<TeamDriversLineupEntity>} The updated team driver lineup for the specified season.
   *
   * @throws {ForbiddenResponse} A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.
   * @throws {NotFoundResponse} A JSON object containing the status code, error and the message of the Not Found (404) response in case no team driver matching the provided team ID, driver ID and season.
   * @throws {InternalServerErrorResponse} A JSON object containing the status code, error and the message of the Internal Error (500) response that is returned when an internal error occurred.
   */

  @ApiOperation({
    summary: "Updates an existing team driver lineup for a specified season.",
    description:
      "This endpoint allows for updating an existing team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year, and supports updating various details of the lineup. This operation is restricted to users with `ADMIN` roles and requires authentication",
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    description:
      "The year of the season to update the team driver lineup for. This should be a four-digit year format.",
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: "teamID",
    required: true,
    type: Number,
    description:
      "The team unique identifier of the team driver lineup for the given season.",
    example: 5,
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    description:
      "The driver unique identifier of the team driver lineup for the given season.",
    example: 10,
  })
  @ApiOkResponse({
    type: TeamDriversLineupEntity,
    description: "The updated team driver lineup for the specified season.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no team driver matching the provided team ID, driver ID and season was found.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Patch(":season/:teamID/:driverID")
  async updateTeamDriverInSpecificSeason(
    @Param()
    { season, teamID, driverID }: GetTeamDriverLineupInSpecificSeasonParams,
    @Body() updateTeamsDriversLineupBodyDto: UpdateTeamsDriversLineupBodyDto,
  ): Promise<TeamDriversLineupEntity> {
    let teamDriverLineupEntry: TeamDriversLineup | null
    try {
      teamDriverLineupEntry = await this.teamsDriversLineupsService.update({
        data: updateTeamsDriversLineupBodyDto,
        where: {
          driverID_teamID_season: {
            season: season,
            teamID: teamID,
            driverID: driverID,
          },
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during the update process for team driver lineup. ` +
          `Failed to update the team ${teamID} for driver ${driverID} for the season ${season}.`,
      )
    }
    if (!teamDriverLineupEntry) {
      throw new NotFoundException(
        `No team driver was found matching the driver ID ${driverID} for team ID ${teamID} for the season ${season}.`,
      )
    }
    return new TeamDriversLineupEntity(teamDriverLineupEntry)
  }

  /**
   * Deletes an existing team driver lineup for a specified season.
   *
   * This endpoint allows for deleting an existing team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param {number} season - The year of the season to retrieve the team driver lineup for. This should be a four-digit year format.
   * @param {number} teamID - The team unique identifier of the team driver lineup for the given season.
   * @param {number} driverID - The driver unique identifier of the team driver lineup for the given season.
   *
   * @returns {Promise<TeamDriversLineupEntity>} The deleted team driver lineup for the specified season.
   *
   * @throws {ForbiddenResponse} A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.
   * @throws {NotFoundResponse} A JSON object containing the status code, error and the message of the Not Found (404) response in case no team driver matching the provided team ID, driver ID and season.
   * @throws {InternalServerErrorResponse} A JSON object containing the status code, error and the message of the Internal Error (500) response that is returned when an internal error occurred.
   */
  @ApiOperation({
    summary: "Deletes an existing team driver lineup for a specified season.",
    description:
      "This endpoint allows for deleting an existing team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with `ADMIN` roles and requires authentication",
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    description:
      "The year of the season to retrieve the team driver lineup for. This should be a four-digit year format.",
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: "teamID",
    required: true,
    type: Number,
    description:
      "The team unique identifier of the team driver lineup for the given season.",
    example: 5,
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    description:
      "The driver unique identifier of the team driver lineup for the given season.",
    example: 10,
  })
  @ApiOkResponse({
    type: TeamDriversLineupEntity,
    description: "The deleted team driver lineup for the specified season.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no team driver matching the provided team ID, driver ID and season.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Delete(":season/:teamID/:driverID")
  async deleteTeamDriverInSpecificSeason(
    @Param()
    { season, teamID, driverID }: GetTeamDriverLineupInSpecificSeasonParams,
  ): Promise<TeamDriversLineupEntity> {
    /**
     * Deletes an existing team driver lineup for a specified season.
     *
     * This endpoint allows for deleting an existing team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with `ADMIN` roles and requires authentication.
     *
     * @param {number} season - The year of the season to retrieve the team driver lineup for. This should be a four-digit year format.
     * @param {number} teamID - The team unique identifier of the team driver lineup for the given season.
     * @param {number} driverID - The driver unique identifier of the team driver lineup for the given season.
     *
     * @returns {Promise<TeamDriversLineupEntity>} The deleted team driver lineup for the specified season.
     *
     * @throws {ForbiddenResponse} A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.
     * @throws {NotFoundResponse} A JSON object containing the status code, error and the message of the Not Found (404) response in case no team driver matching the provided team ID, driver ID and season.
     * @throws {InternalServerErrorResponse} A JSON object containing the status code, error and the message of the Internal Error (500) response that is returned when an internal error occurred.
     */

    let teamDriverLineupEntry: TeamDriversLineup | null = null
    try {
      teamDriverLineupEntry = await this.teamsDriversLineupsService.remove({
        driverID_teamID_season: {
          season: season,
          teamID: teamID,
          driverID: driverID,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during the delete process for team driver lineup. ` +
          `Failed to delete the team ${teamID} for driver ${driverID} for the season ${season}.`,
      )
    }
    if (!teamDriverLineupEntry) {
      throw new NotFoundException(
        `No team driver was found matching the driver ID ${driverID} for team ID ${teamID} for the season ${season}.`,
      )
    }
    return new TeamDriversLineupEntity(teamDriverLineupEntry)
  }
}
