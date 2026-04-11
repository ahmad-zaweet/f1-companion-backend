import { Injectable } from "@nestjs/common"
import { Prisma, TeamDriversLineup } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"

@Injectable()
export class TeamsDriversLineupsService {
  constructor(private readonly prismaService: PrismaService) {
    /**
     * Creates an instance of the TeamsDriversLineupsService class.
     * @param prismaService - The PrismaService instance used for interacting with the database.
     */
  }

  async create(
    createTeamDriversLineupData: Prisma.TeamDriversLineupCreateInput,
  ): Promise<TeamDriversLineup> {
    /**
     * Creates a new TeamDriversLineup record in the database.
     *
     * @param createTeamDriversLineupData - The data for creating the TeamDriversLineup record.

     * @returns A promise that resolves to the created TeamDriversLineup record.
     */

    return await this.prismaService.client.teamDriversLineup.create({
      data: { ...createTeamDriversLineupData },
    })
  }

  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.TeamDriversLineupInclude
    cursor?: Prisma.TeamDriversLineupWhereUniqueInput
    where?: Prisma.TeamDriversLineupWhereInput
    orderBy?: Prisma.TeamDriversLineupOrderByWithAggregationInput
  }): Promise<TeamDriversLineup[]> {
    /**
     * Retrieves multiple TeamDriversLineup records from the database.
     *
     * @param params - The parameters for the query.
     * @param params.skip - The number of records to skip.
     * @param params.take - The number of records to take.
     * @param params.include - The related records to include in the result.
     * @param params.cursor - The cursor for pagination.
     * @param params.where - The conditions to filter the records.
     * @param params.orderBy - The order by criteria for the records.
     *
     * @returns A promise that resolves to an array of TeamDriversLineup records.
     */

    return await this.prismaService.client.teamDriversLineup.findMany(params)
  }

  async count(params: {
    where?: Prisma.TeamDriversLineupWhereInput
  }): Promise<number> {
    return await this.prismaService.client.teamDriversLineup.count(params)
  }

  async findOne(params: {
    where: Prisma.TeamDriversLineupWhereUniqueInput
    include?: Prisma.TeamDriversLineupInclude
  }): Promise<TeamDriversLineup | null> {
    /**
     * Retrieves a single TeamDriversLineup record from the database.
     *
     * @param params - The parameters for the query.
     * @param params.where - The unique identifier of the TeamDriversLineup record to retrieve.
     * @param params.include - The related records to include in the result.
     *
     * @returns A promise that resolves to the retrieved TeamDriversLineup record, or null if no record was found.
     */

    return await this.prismaService.client.teamDriversLineup.findUnique(params)
  }

  async update(params: {
    data: Prisma.TeamDriversLineupUpdateInput
    where: Prisma.TeamDriversLineupWhereUniqueInput
  }): Promise<TeamDriversLineup | null> {
    /**
     * Updates a TeamDriversLineup record in the database.
     *
     * @param params - The parameters for the update operation.
     * @param params.data - The updated data for the TeamDriversLineup record.
     * @param params.where - The unique identifier of the TeamDriversLineup record to update.
     *
     * @returns A promise that resolves to the updated TeamDriversLineup record, or null if no record was found.
     */

    return await this.prismaService.client.teamDriversLineup.update(params)
  }

  async remove(
    where: Prisma.TeamDriversLineupWhereUniqueInput,
  ): Promise<TeamDriversLineup | null> {
    /**
     * Removes a TeamDriversLineup record from the database.
     *
     * @param where - The unique identifier of the TeamDriversLineup record to remove.
     *
     * @returns A promise that resolves to the removed TeamDriversLineup record, or null if no record was found.
     */

    return await this.prismaService.client.teamDriversLineup.delete({ where })
  }
}
