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
import { ApiOperation } from "@nestjs/swagger"
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import { Team } from "@/generated/prisma/client"
import { Role } from "@/generated/prisma/enums"
import { AuthenticatedGuard } from "../auth/auth-guards/authenticated.guard"
import { Roles } from "../auth/roles.decorator"
import { RolesGuard } from "../auth/roles.guard"
import { CreateTeamDto } from "./dto/create-team.dto"
import { GetTeamsDto } from "./dto/get-teams.dto"
import { GetTeamParams } from "./dto/params/get-team.params"
import { UpdateTeamDto } from "./dto/update-team.dto"
import { TeamEntity } from "./entities/team.entity"
import { TeamsService } from "./teams.service"

@Controller("teams")
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @ApiOperation({ summary: "Get all teams with optional filtering" })
  @ApiPaginatedResponse(TeamEntity)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getTeams(
    @Query() query: GetTeamsDto,
  ): Promise<PaginatedResponseDto<TeamEntity>> {
    const {
      skip,
      take,
      base,
      firstTeamEntry,
      firstTeamEntryBefore,
      firstTeamEntryAfter,
      worldChampionships,
      worldChampionshipsLessThan,
      worldChampionshipsMoreThan,
      polePositions,
      polePositionsLessThan,
      polePositionsMoreThan,
      fastestLaps,
      fastestLapsLessThan,
      fastestLapsMoreThan,
      sortBy,
      sortOrder,
    } = query

    const firstEntry =
      firstTeamEntryBefore || firstTeamEntryAfter
        ? {
            ...(firstTeamEntryBefore && { lt: firstTeamEntryBefore }),
            ...(firstTeamEntryAfter && { gt: firstTeamEntryAfter }),
          }
        : firstTeamEntry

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

    const poles =
      polePositionsLessThan || polePositionsMoreThan
        ? {
            ...(polePositionsLessThan && { lt: polePositionsLessThan }),
            ...(polePositionsMoreThan && { gt: polePositionsMoreThan }),
          }
        : polePositions

    const laps =
      fastestLapsLessThan || fastestLapsMoreThan
        ? {
            ...(fastestLapsLessThan && { lt: fastestLapsLessThan }),
            ...(fastestLapsMoreThan && { gt: fastestLapsMoreThan }),
          }
        : fastestLaps

    const filters = {
      ...(base && { base: { contains: base } }),
      ...(firstEntry && { firstTeamEntry: firstEntry }),
      ...(championships !== null && { worldChampionships: championships }),
      ...(poles !== null && { polePositions: poles }),
      ...(laps !== null && { fastestLaps: laps }),
    }

    const order = sortBy
      ? {
          ...(sortBy && {
            [sortBy]: sortOrder,
          }),
        }
      : undefined

    return await paginate<Team, TeamEntity>(
      {
        skip,
        take,
        findMany: () =>
          this.teamsService.findMany({
            skip,
            take,
            where: filters,
            orderBy: order,
          }),
        count: () => this.teamsService.count({ where: filters }),
      },
      (team) => new TeamEntity(team),
    )
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":teamID")
  async getTeamByID(@Param() params: GetTeamParams): Promise<TeamEntity> {
    const { teamID } = params

    const team = await this.teamsService.findOne({ id: teamID })
    if (!team)
      throw new NotFoundException(
        `No team was found with the specified ID ${teamID}.`,
      )

    return new TeamEntity(team)
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createTeam(@Body() createTeamDto: CreateTeamDto): Promise<TeamEntity> {
    return new TeamEntity(await this.teamsService.create(createTeamDto))
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":teamID")
  async updateTeam(
    @Param() params: GetTeamParams,
    @Body() updateTeamDto: UpdateTeamDto,
  ): Promise<TeamEntity> {
    const { teamID } = params

    const team = await this.teamsService.update({
      data: updateTeamDto,
      where: { id: teamID },
    })
    if (!team)
      throw new NotFoundException(
        `No team was found with the specified ID ${teamID}.`,
      )

    return new TeamEntity(team)
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":teamID")
  async deleteTeam(@Param() params: GetTeamParams): Promise<TeamEntity> {
    const { teamID } = params

    const team = await this.teamsService.remove({ id: teamID })
    if (!team)
      throw new NotFoundException(
        `No team was found with the specified ID ${teamID}.`,
      )

    return new TeamEntity(team)
  }
}
