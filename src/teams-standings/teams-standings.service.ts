import { Injectable } from "@nestjs/common"
import { Prisma, TeamStandings } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"

@Injectable()
export class TeamsStandingsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(
    createTeamStandingsData: Prisma.TeamStandingsCreateInput,
  ): Promise<TeamStandings> {
    /**
     * Creates a new team standings entry.
     *
     * @param createTeamStandingsData - The data for creating the team standings entry.
     * @returns A promise that resolves to the created team standings entry.
     */
    return await this.prismaService.client.teamStandings.create({
      data: { ...createTeamStandingsData },
    })
  }

  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.TeamStandingsInclude
    cursor?: Prisma.TeamStandingsWhereUniqueInput
    where?: Prisma.TeamStandingsWhereInput
    orderBy?: Prisma.TeamStandingsOrderByWithAggregationInput
  }): Promise<TeamStandings[]> {
    /**
     * Retrieves multiple team standings entries based on the provided parameters.
     *
     * @param params - The parameters for retrieving the team standings entries.
     * @returns A promise that resolves to an array of team standings entries.
     */

    return await this.prismaService.client.teamStandings.findMany(params)
  }

  async count(params: {
    where?: Prisma.TeamStandingsWhereInput
  }): Promise<number> {
    return await this.prismaService.client.teamStandings.count(params)
  }

  async findOne(params: {
    where: Prisma.TeamStandingsWhereUniqueInput
    include?: Prisma.TeamStandingsInclude
  }): Promise<TeamStandings | null> {
    /**
     * Retrieves a single team standings entry based on the provided parameters.
     *
     * @param params - The parameters for retrieving the team standings entry.
     * @param params.where - The unique identifier of the team standings entry.
     * @param params.include - Optional. The related entities to include in the result.
     * @returns A promise that resolves to the retrieved team standings entry, or null if not found.
     */

    return await this.prismaService.client.teamStandings.findUnique(params)
  }

  async update(params: {
    data: Prisma.TeamStandingsUpdateInput
    where: Prisma.TeamStandingsWhereUniqueInput
  }): Promise<TeamStandings | null> {
    /**
     * Updates a team standings entry.
     *
     * @param params - The parameters for updating the team standings entry.
     * @param params.data - The data to update the team standings entry with.
     * @param params.where - The unique identifier of the team standings entry to update.
     * @returns A promise that resolves to the updated team standings entry, or null if not found.
     */
    return await this.prismaService.client.teamStandings.update(params)
  }

  async remove(
    where: Prisma.TeamStandingsWhereUniqueInput,
  ): Promise<TeamStandings | null> {
    /**
     * Removes a team standings entry.
     *
     * @param where - The unique identifier of the team standings entry to remove.
     * @returns A promise that resolves to the removed team standings entry, or null if not found.
     */

    return await this.prismaService.client.teamStandings.delete({ where })
  }
}
