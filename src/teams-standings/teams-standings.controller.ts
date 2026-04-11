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
  ApiBody,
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
import { Role, Team, TeamStandings } from "@/generated/prisma/client"
import { CURRENT_YEAR } from "../_consts/constants"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "../_types/Responses"
import { AuthenticatedGuard } from "../auth/auth-guards/authenticated.guard"
import { Roles } from "../auth/roles.decorator"
import { RolesGuard } from "../auth/roles.guard"
import { TeamsService } from "../teams/teams.service"
import { CreateTeamStandingBodyDto } from "./dto/create-team-standing.body.dto"
import { GetTeamsStandingsQueryDto } from "./dto/get-teams-standings.query.dto"
import { GetTeamStandingInSpecifiedSeasonParams } from "./dto/params/get-team-standing-in-specified-season.params"
import { UpdateTeamStandingBodyDto } from "./dto/update-team-standing.body.dto"
import { TeamStandingEntity } from "./entities/team-standing.entity"
import { TeamsStandingsService } from "./teams-standings.service"

@ApiCookieAuth()
@ApiTags("Teams Standings")
@Controller("teams-standings")
export class TeamsStandingsController {
  /**
   * Controller responsible for handling requests related to teams standings.
   */

  constructor(
    private readonly teamsStandingsService: TeamsStandingsService,
    private readonly teamsService: TeamsService,
  ) {
    /**
     * Creates a new instance of the TeamsStandingsController class.
     *
     * @param teamsStandingsService - The service responsible for handling teams standings.
     * @param teamsService - The service responsible for handling teams.
     */
  }

  @ApiOperation({
    description:
      "Retrieves an array of team standings based on provided filters such as `season`, `points`, `team ID`, and more. It supports pagination through `skip` and `take` parameters and allows sorting by a specified column in ascending or descending order.",
  })
  @ApiPaginatedResponse(TeamStandingEntity)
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
  async getTeamsStandings(
    @Query()
    {
      includeTeam,
      skip,
      take,
      season,
      seasonBefore,
      seasonAfter,
      points,
      pointsLessThan,
      pointsMoreThan,
      teamID,
      teamName,
      sortBy,
      sortOrder,
    }: GetTeamsStandingsQueryDto,
  ): Promise<PaginatedResponseDto<TeamStandingEntity>> {
    /**
     * Retrieves the teams standings based on the provided query parameters.
     *
     * @param includeTeam {boolean} - Indicates whether to include the team details in the response.
     * @param skip {number} - The number of records to skip.
     * @param take {number} - The number of records to take.
     * @param season {number} - The season to filter the standings.
     * @param seasonBefore {number} - The maximum season value to filter the standings.
     * @param seasonAfter {number} - The minimum season value to filter the standings.
     * @param points {number} - The points to filter the standings.
     * @param pointsLessThan {number} - The maximum points value to filter the standings.
     * @param pointsMoreThan {number} - The minimum points value to filter the standings.
     * @param teamID {number} - The team ID to filter the standings.
     * @param teamName {string} - The team name containing the specified value to filter the standings.
     * @param sortBy {string} - The column to sort the standings.
     * @param sortOrder {string} - The sort order for the standings.
     *
     * @returns {Promise<PaginatedResponseDto<TeamStandingEntity>>} A promise that resolves to a paginated response of TeamStandingsEntity objects.
     *
     * @throws {InternalServerErrorException} - If an internal error occurred.
     */
    try {
      const teamStandingsSeason =
        seasonBefore || seasonAfter
          ? {
              ...(seasonBefore && { lt: seasonBefore }),
              ...(seasonAfter && { gt: seasonAfter }),
            }
          : season

      const teamStandingsPoints =
        pointsLessThan || pointsMoreThan
          ? {
              ...(pointsLessThan && { lt: pointsLessThan }),
              ...(pointsMoreThan && { gt: pointsMoreThan }),
            }
          : points

      const filters = {
        ...(teamStandingsSeason && { season: teamStandingsSeason }),
        ...(teamStandingsPoints && { points: teamStandingsPoints }),
        ...(teamID && { teamID: teamID }),
        ...(teamName && {
          team: {
            name: {
              contains: teamName.toLowerCase(),
            },
          },
        }),
      }

      return await paginate<TeamStandings, TeamStandingEntity>(
        {
          skip,
          take,
          findMany: () =>
            this.teamsStandingsService.findMany({
              skip,
              take,
              where: filters,
              include: { team: includeTeam },
              orderBy: sortBy ? { [sortBy]: sortOrder } : undefined,
            }),
          count: () => this.teamsStandingsService.count({ where: filters }),
        },
        (standing) => new TeamStandingEntity(standing),
      )
    } catch {
      throw new InternalServerErrorException(
        "An error occurred in retrieving Teams Standings.",
      )
    }
  }

  @ApiOperation({
    description:
      "Fetches a specific team standing record based on the given season and team ID. It optionally includes team details in the response.",
  })
  @ApiParam({
    name: "season",
    type: Number,
    description: "The season in which the standing currently is in.",
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: "teamID",
    type: Number,
    description: "The team ID for the team which their standing to be fetched.",
    example: 1,
  })
  @ApiOkResponse({
    type: TeamStandingEntity,
    description:
      "The team standing entity that matches the specified team ID and season.",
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
      "in case no team standing matching the specified season and team ID exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":season/:teamID")
  async getTeamStandingInSpecifiedSeason(
    @Param() { teamID, season }: GetTeamStandingInSpecifiedSeasonParams,
    @Query() { includeTeam }: GetTeamsStandingsQueryDto,
  ): Promise<TeamStandingEntity> {
    /**
     * Retrieves the team standing in the specified season.
     *
     * @param teamID - The ID of the team.
     * @param season - The season.
     * @param includeTeam - Indicates whether to include the team details in the response.
     *
     * @returns {Promise<TeamStandingEntity>} A promise that resolves to the team standing in the specified season.
     *
     * @throws {NotFoundException} if no team standing result is found for the specified team ID and season.
     * @throws {InternalServerErrorException} if an error occurs while retrieving the team standings result.
     */
    let teamStandingInSpecifiedSeason: TeamStandings | null
    try {
      teamStandingInSpecifiedSeason = await this.teamsStandingsService.findOne({
        where: {
          teamID_season: {
            teamID: teamID,
            season: season,
          },
        },
        include: {
          team: includeTeam,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        "An error occurred in retrieving team standings result.",
      )
    }

    if (!teamStandingInSpecifiedSeason) {
      throw new NotFoundException(`No team standings result was found
      matching the team ID ${teamID} in the season ${season}.`)
    }

    return new TeamStandingEntity(teamStandingInSpecifiedSeason)
  }

  @ApiOperation({
    description:
      "Creates a new team standing record with details such as team ID, season, and points. This endpoint is restricted to users with the `ADMIN` role.",
  })
  @ApiBody({
    type: CreateTeamStandingBodyDto,
    description:
      "The data of the team standing to be created, which includes the Team ID to connect to the Team Standing, the season" +
      " of the standing and the number of points that the team has accumulated.",
  })
  @ApiCreatedResponse({
    type: TeamStandingEntity,
    description: "The created team standing entity.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createTeamStanding(
    @Body() { teamID, points, season }: CreateTeamStandingBodyDto,
  ): Promise<TeamStandingEntity> {
    /**
     * Creates a new team standing entry.
     *
     * @param teamID - The ID of the team.
     * @param points - The points for the team.
     * @param season - The season for the team standing.
     *
     * @returns {Promise<TeamStandingEntity>} A promise that resolves to the created team standing entry.
     *
     * @throws {NotFoundException} if no team is found with the specified team ID.
     * @throws {InternalServerErrorException} if an error occurs during fetching the team that
     * corresponds to the specified ID or creating the team standings result.
     */
    let team: Team | null
    let createdTeamStandings: TeamStandings
    try {
      team = await this.teamsService.findOne({
        id: teamID,
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during fetching the team that ` +
          `matches the specified team ID ${teamID}.`,
      )
    }
    if (!team)
      throw new NotFoundException(
        `No team was found matching the specified team ID ${teamID}.`,
      )

    try {
      createdTeamStandings = await this.teamsStandingsService.create({
        team: {
          connect: {
            id: team.id,
          },
        },
        points: points,
        season: season,
      })

      return new TeamStandingEntity(createdTeamStandings)
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during creating team standings result.`,
      )
    }
  }

  @ApiOperation({
    description:
      "Updates an existing team standing record for a specified season and team ID with new values for points and/or season. This operation is limited to `ADMIN` users.",
  })
  @ApiParam({
    name: "season",
    type: Number,
    description: "The season in which the standing currently is in.",
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: "teamID",
    type: Number,
    description: "The team ID for the team which their standing to be fetched.",
    example: 1,
  })
  @ApiBody({
    type: UpdateTeamStandingBodyDto,
    description: "Data required to update an existing team standing.",
    examples: {
      firstExample: {
        summary: "Update points and season",
        value: {
          points: 42,
          season: 2022,
        },
      },
      secondExample: {
        summary: "Update points",
        value: {
          points: 36,
        },
      },
    },
  })
  @ApiOkResponse({
    type: TeamStandingEntity,
    description: "The updated team standing entity.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no team standing matching the specified season and team ID exists.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":season/:teamID")
  async updateTeamStandingInSpecifiedSeason(
    @Param() { teamID, season }: GetTeamStandingInSpecifiedSeasonParams,
    @Body() updateTeamStandingDto: UpdateTeamStandingBodyDto,
  ): Promise<TeamStandingEntity> {
    /**
     * Updates the team standing for a specified season and team ID.
     *
     * @param {GetTeamStandingInSpecifiedSeasonParams} params - The parameters containing the team ID and season.
     * @param {UpdateTeamStandingBodyDto} updateTeamStandingDto - The data to update the team standing.
     *
     * @returns {Promise<TeamStandingEntity>} - The updated team standing entity.
     *
     * @throws {NotFoundException} - If no team standings result is found matching the team ID and season.
     * @throws {InternalServerErrorException} - If an internal error occurs during the update process.
     */
    let teamStanding: TeamStandings | null = null
    try {
      teamStanding = await this.teamsStandingsService.update({
        data: updateTeamStandingDto,
        where: {
          teamID_season: {
            teamID: teamID,
            season: season,
          },
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during the update process for team standings. ` +
          `Failed to update standings for team ID ${teamID} in season ${season}. `,
      )
    }

    if (!teamStanding)
      throw new NotFoundException(
        `No team standings result was found ` +
          `matching the team ID ${teamID} in the season ${season}.`,
      )

    return new TeamStandingEntity(teamStanding)
  }

  @ApiOperation({
    description:
      "Deletes a team standing record for the given season and team ID. This action is permitted only for users with the `ADMIN` role.",
  })
  @ApiParam({
    name: "season",
    type: Number,
    description: "The season in which the standing currently is in.",
    example: CURRENT_YEAR,
  })
  @ApiParam({
    name: "teamID",
    type: Number,
    description: "The team ID for the team which their standing to be fetched.",
    example: 1,
  })
  @ApiOkResponse({
    type: TeamStandingEntity,
    description: "The team standing entity that was deleted.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no team standing matching the specified season and team ID exists.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "in case the user is not authenticated.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":season/:teamID")
  async deleteTeamStandingInSpecifiedSeason(
    @Param() { season, teamID }: GetTeamStandingInSpecifiedSeasonParams,
  ): Promise<TeamStandingEntity> {
    /**
     * Deletes the team standing entry for the specified season and team ID.
     *
     * @param season - The season of the team standing entry.
     * @param teamID - The ID of the team.
     *
     * @returns {Promise<TeamStandingEntity>} A promise that resolves to the deleted team standing entry.
     *
     * @throws {NotFoundException} if no team standing result is found for the specified team ID and season.
     * @throws {InternalServerErrorException} if an error occurs during the delete process for team standings.
     */
    let teamStanding: TeamStandings | null = null

    try {
      teamStanding = await this.teamsStandingsService.remove({
        teamID_season: {
          teamID: teamID,
          season: season,
        },
      })
    } catch {
      throw new InternalServerErrorException(`An error occurred during the delete process for team standings.
      Failed to delete standings for team ID ${teamID} in season ${season}.`)
    }

    if (!teamStanding) {
      throw new NotFoundException(`No team standings result was found
      matching the team ID ${teamID} in the season ${season}.`)
    }

    return new TeamStandingEntity(teamStanding)
  }
}
