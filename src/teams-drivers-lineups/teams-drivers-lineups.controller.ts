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
} from '@nestjs/common';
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
} from '@nestjs/swagger';
import { Role } from '@prisma/client';

import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from '../_types/Responses';
import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';
import { CreateTeamsDriversLineupBodyDto } from './dto/create-teams-drivers-lineup.body.dto';
import { GetTeamsDriversLineupQueryDto } from './dto/get-teams-drivers-lineup.query.dto';
import { GetTeamDriverLineupInSpecificSeasonParams } from './dto/params/get-team-driver-lineup-in-specific-season.params';
import { GetTeamDriverInSpecificSeasonQueryDto } from './dto/get-team-driver-in-specific-season.query.dto';
import { TeamDriversLineupEntity } from './entities/team-drivers-lineup.entity';
import { AuthenticatedGuard } from '../auth/auth-guards/authenticated.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { TeamsService } from '../teams/teams.service';
import { DriversService } from '../drivers/drivers.service';
import { CURRENT_YEAR } from '../_consts/constants';
import { UpdateTeamsDriversLineupBodyDto } from './dto/update-teams-drivers-lineup.body.dto';

@ApiCookieAuth()
@ApiTags('Teams Drivers Lineups')
@Controller('teams-drivers-lineups')
export class TeamsDriversLineupsController {
  /**
   * Controller for managing teams drivers lineups.
   *
   * @description
   * This controller is responsible for handling HTTP requests related to teams drivers lineups.
   *
   */
  constructor(
    private readonly teamsDriversLineupsService: TeamsDriversLineupsService,
    private readonly teamsService: TeamsService,
    private readonly driversService: DriversService,
  ) {
    /**
     * Creates a new instance of the TeamsDriversLineupsController class.
     *
     * @param teamsStandingsService {TeamsDriversLineupsService} - The service responsible for handling teams drivers lineups.
     * @param teamsService {TeamsService} - The service responsible for handling teams.
     * @param driversService {DriversService} - The service responsible for handling drivers.
     *
     */
  }

  @ApiOperation({
    summary:
      'Retrieves teams drivers lineups based on the provided query parameters.',
    description:
      'This endpoint allows to query teams drivers lineups with various filters such as `season`, `team`, and `driver` details. It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters. It is protected and requires authentication.',
  })
  @ApiOkResponse({
    type: [TeamDriversLineupEntity],
    description:
      'An array of all Teams Drivers Lineups or an array of Teams Drivers Lineups based on the provided filters.',
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      'A JSON object containing the status code, error and the message of the Forbidden (403) response ' +
      'that is returned when a user is not authorized to access this endpoint.',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error and the message of the Internal Error (500) response ' +
      'that is returned when an internal error occurred.',
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getTeamsDriversLineups(
    @Query()
    {
      includeTeam,
      includeDriver,
      skip,
      take,
      season,
      seasonBefore,
      seasonAfter,
      sortBy,
      sortOrder,
    }: GetTeamsDriversLineupQueryDto,
  ): Promise<TeamDriversLineupEntity[]> {
    /**
     * Retrieves teams drivers lineups based on the provided query parameters.
     *
     * @param includeTeam {boolean} - A flag indicating whether to include team details in the response.
     * @param includeDrivers {boolean} - A flag indicating whether to include driver details in the response.
     * @param skip {number} - The number of records to skip.
     * @param take {number} - The number of records to take.
     * @param season {number} - The exact year of the season for which the teams drivers lineups are being queried.
     * @param seasonBefore {number} - The year of the season to filter the teams drivers lineups being queried previous to that year.
     * @param seasonAfter {number} - The year of the season to filter the teams drivers lineups being queried after that year.
     * @param sortBy {string} - The column name to sort the results by.
     * @param sortOrder {string} - The sort order ('asc' or 'desc').
     *
     * @returns A promise that resolves to an array of TeamDriversLineupEntity objects representing the retrieved teams drivers lineups.
     *
     * @throws {InternalServerErrorException} - If an error occurs while retrieving the teams drivers lineups.
     */
    try {
      const driverLineupsSeason =
        seasonBefore || seasonAfter
          ? {
              ...(seasonBefore && { lt: seasonBefore }),
              ...(seasonAfter && { gt: seasonAfter }),
            }
          : season;

      const filters = {
        ...(driverLineupsSeason && { season: driverLineupsSeason }),
      };

      const teamsDriversLineups =
        await this.teamsDriversLineupsService.findMany({
          skip: skip,
          take: take,
          where: filters,
          include: {
            driver: includeDriver,
            team: includeTeam,
          },
          orderBy: sortBy ? { [sortBy]: sortOrder } : undefined,
        });
      return teamsDriversLineups.map(
        (lineup) => new TeamDriversLineupEntity(lineup),
      );
    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred in retrieving Teams Drivers Lineups.',
      );
    }
  }

  @ApiOperation({
    summary: 'Retrieves a specific team driver for a given season.',
    description:
      'Fetches a detailed view of a specific driver’s lineup within a team for a specified season. Supports the ability to include additional details about the team and the driver. This endpoint is useful for retrieving data about teams compositions in specific seasons. It is protected and requires authentication.',
  })
  @ApiParam({
    name: 'season',
    required: true,
    type: Number,
    description:
      'The year of the season to retrieve the team driver lineup for. This should be a four-digit year format.',
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: 'teamID',
    required: true,
    type: Number,
    description:
      'The team unique identifier of the team driver lineup for the given season.',
    example: 5,
  })
  @ApiParam({
    name: 'driverID',
    required: true,
    type: Number,
    description:
      'The driver unique identifier of the team driver lineup for the given season.',
    example: 10,
  })
  @ApiOkResponse({
    type: TeamDriversLineupEntity,
    description:
      'The team driver lineup entity that matches the specified driver ID, team ID and season.',
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      'A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      'A JSON object containing the status code, error and the message of the Not Found (404) response ' +
      'in case no team driver lineup matching the specified season ,team ID and driver ID exists.',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.',
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(':season/:teamID/:driverID')
  async getTeamDriverInSpecificSeason(
    @Param()
    { season, teamID, driverID }: GetTeamDriverLineupInSpecificSeasonParams,
    @Query()
    { includeTeam, includeDriver }: GetTeamDriverInSpecificSeasonQueryDto,
  ): Promise<TeamDriversLineupEntity> {
    /**
     * Retrieves a specific team driver for a given season.
     *
     * @param {number} season - The season which the given driver was part of the given team.
     * @param {number} teamID - The ID of the team.
     * @param {number} driverID - The ID of the driver.
     *
     * @param {boolean} includeTeam -  A boolean flag that specifies whether to include the team details in the response.
     * @param {boolean} includeDriver - A boolean flag that specifies whether to include the driver details in the response.
     *
     * @returns {Promise<TeamDriversLineupEntity>} - A promise that resolves to the team driver for the specified season, team, and driver.
     *
     * @throws {InternalServerErrorException} - If an error occurs while retrieving the team driver.
     * @throws {NotFoundException} - If no driver is found with the specified ID for the team and season.
     */
    let teamDriverLineupEntry;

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
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred in retrieving Teams Driver Lineup.',
      );
    }

    if (!teamDriverLineupEntry) {
      throw new NotFoundException(
        `No driver was found with the specified ID ${driverID} for the team with ID ${teamID} in the season ${season}.`,
      );
    }

    return new TeamDriversLineupEntity(teamDriverLineupEntry);
  }

  @ApiOperation({
    summary: 'Creates a team driver for a specific season.',
    description:
      'This endpoint allows for the creation of a new team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with ADMIN roles and requires authentication.',
  })
  @ApiCreatedResponse({
    type: TeamDriversLineupEntity,
    description: 'The created team driver lineup for the specified season.',
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      'A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      'A JSON object containing the status code, error and the message of the Not Found (404) response ' +
      'in case no team matching the team ID or no driver matching the driver ID exists.',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error and the message of the Internal Error (500) response ' +
      'that is returned when an internal error occurred.',
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createTeamDriverInSpecificSeason(
    @Body() { teamID, driverID, season }: CreateTeamsDriversLineupBodyDto,
  ): Promise<TeamDriversLineupEntity> {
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

    let team, driver, createdTeamDriverLineup;
    try {
      team = await this.teamsService.findOne({
        id: teamID,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `An error occurred in fetching the team that ` +
          `matches the specified team ID ${teamID}.`,
      );
    }
    try {
      driver = await this.driversService.findOne({
        where: {
          id: driverID,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `An error occurred in fetching the driver that ` +
          `matches the specified driver ID ${driverID}.`,
      );
    }
    if (!team) {
      throw new NotFoundException(
        `No team was found matching the specified team ID ${teamID}.`,
      );
    }
    if (!driver) {
      throw new NotFoundException(
        `No driver was found matching the specified driver ID ${driverID}.`,
      );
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
      });
      return new TeamDriversLineupEntity(createdTeamDriverLineup);
    } catch (error) {
      throw new InternalServerErrorException(
        `An error occurred during creating the team driver lineup.`,
      );
    }
  }

  @ApiOperation({
    summary: 'Updates an existing team driver lineup for a specified season.',
    description:
      'This endpoint allows for updating an existing team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year, and supports updating various details of the lineup. This operation is restricted to users with `ADMIN` roles and requires authentication',
  })
  @ApiParam({
    name: 'season',
    required: true,
    type: Number,
    description:
      'The year of the season to update the team driver lineup for. This should be a four-digit year format.',
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: 'teamID',
    required: true,
    type: Number,
    description:
      'The team unique identifier of the team driver lineup for the given season.',
    example: 5,
  })
  @ApiParam({
    name: 'driverID',
    required: true,
    type: Number,
    description:
      'The driver unique identifier of the team driver lineup for the given season.',
    example: 10,
  })
  @ApiOkResponse({
    type: TeamDriversLineupEntity,
    description: 'The updated team driver lineup for the specified season.',
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      'A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      'A JSON object containing the status code, error and the message of the Not Found (404) response ' +
      'in case no team driver matching the provided team ID, driver ID and season.',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error and the message of the Internal Error (500) response ' +
      'that is returned when an internal error occurred.',
  })
  @Patch(':season/:teamID/:driverID')
  async updateTeamDriverInSpecificSeason(
    @Param()
    { season, teamID, driverID }: GetTeamDriverLineupInSpecificSeasonParams,
    @Body() updateTeamsDriversLineupBodyDto: UpdateTeamsDriversLineupBodyDto,
  ): Promise<TeamDriversLineupEntity> {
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

    let teamDriverLineupEntry;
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
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `An error occurred during the update process for team driver lineup. ` +
          `Failed to update the team ${teamID} for driver ${driverID} for the season ${season}.`,
      );
    }
    if (!teamDriverLineupEntry) {
      throw new NotFoundException(
        `No team driver was found matching the driver ID ${driverID} for team ID ${teamID} for the season ${season}.`,
      );
    }
    return new TeamDriversLineupEntity(teamDriverLineupEntry);
  }

  @ApiOperation({
    summary: 'Deletes an existing team driver lineup for a specified season.',
    description:
      'This endpoint allows for deleting an existing team-driver lineup entry for a specified season. It requires the IDs of the team and the driver, along with the season year. This operation is restricted to users with `ADMIN` roles and requires authentication',
  })
  @ApiParam({
    name: 'season',
    required: true,
    type: Number,
    description:
      'The year of the season to retrieve the team driver lineup for. This should be a four-digit year format.',
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: 'teamID',
    required: true,
    type: Number,
    description:
      'The team unique identifier of the team driver lineup for the given season.',
    example: 5,
  })
  @ApiParam({
    name: 'driverID',
    required: true,
    type: Number,
    description:
      'The driver unique identifier of the team driver lineup for the given season.',
    example: 10,
  })
  @ApiOkResponse({
    type: TeamDriversLineupEntity,
    description: 'The deleted team driver lineup for the specified season.',
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      'A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      'A JSON object containing the status code, error and the message of the Not Found (404) response ' +
      'in case no team driver matching the provided team ID, driver ID and season.',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error and the message of the Internal Error (500) response ' +
      'that is returned when an internal error occurred.',
  })
  @Delete(':season/:teamID/:driverID')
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

    let teamDriverLineupEntry;
    try {
      teamDriverLineupEntry = await this.teamsDriversLineupsService.remove({
        driverID_teamID_season: {
          season: season,
          teamID: teamID,
          driverID: driverID,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `An error occurred during the delete process for team driver lineup. ` +
          `Failed to delete the team ${teamID} for driver ${driverID} for the season ${season}.`,
      );
    }
    if (!teamDriverLineupEntry) {
      throw new NotFoundException(
        `No team driver was found matching the driver ID ${driverID} for team ID ${teamID} for the season ${season}.`,
      );
    }
    return new TeamDriversLineupEntity(teamDriverLineupEntry);
  }
}
