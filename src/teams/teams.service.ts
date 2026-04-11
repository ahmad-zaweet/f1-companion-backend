import { Inject, Injectable, Logger, LoggerService } from "@nestjs/common"
import { PrismaService } from "@/common/prisma.service"
import { Prisma, Team } from "@/generated/prisma/client"

/**
 * Service responsible for handling CRUD operations related to teams.
 * Utilizes PrismaService for database interactions and LoggerService for logging.
 */
@Injectable()
export class TeamsService {
  constructor(
    private readonly prismaService: PrismaService,
    @Inject(Logger) private readonly loggerService: LoggerService,
  ) {}

  /**
   * Creates a new team with the provided data.
   *
   * @param createTeamData The data to create the new team.
   * @returns A Promise that resolves to the newly created team.
   * @throws {any} Throws an error if there is a unique constraint violation for the team name
   * or if an unknown error occurs during team creation.
   */
  async create(createTeamData: Prisma.TeamCreateInput): Promise<Team> {
    try {
      this.loggerService.log(
        `Creating a new team with name: ${createTeamData.name}`,
        TeamsService.name,
      )
      const newTeam = await this.prismaService.client.team.create({
        data: createTeamData,
      })
      this.loggerService.log(
        `Team created successfully: ${newTeam.name}.`,
        TeamsService.name,
      )
      return newTeam
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          this.loggerService.warn(
            `Cannot create team due to a unique constraint violation, a new team cannot be created with the provided name ${createTeamData.name}.`,
            TeamsService.name,
          )
          throw error
        }
      }
      this.loggerService.error(
        `An unknown error occurred in creating the team with the provided data.`,
        TeamsService.name,
      )
      throw error
    }
  }

  /**
   * Retrieves multiple teams based on the provided parameters.
   *
   * @param params {Object} The parameters for filtering, skipping, taking, ordering and cursor positioning.
   * @param params.skip {number} The number of records to skip.
   * @param params.take{ number} The number of records to take.
   * @param params.cursor {Prisma.TeamWhereUniqueInput} The cursor for finding records after a specific record.
   * @param params.where {Prisma.TeamWhereInput} The conditions to filter the teams.
   * @param params.orderBy {Prisma.TeamOrderByWithAggregationInput} The field and order to use for sorting the teams.
   * @returns {Promise<Team[]>} A Promise that resolves to an array of teams based on the provided filter parameters.
   * @throws {any} Throws an error if there is an issue while fetching multiple teams.
   */
  async findMany(params: {
    skip?: number
    take?: number
    cursor?: Prisma.TeamWhereUniqueInput
    where?: Prisma.TeamWhereInput
    orderBy?: Prisma.TeamOrderByWithAggregationInput
  }): Promise<Team[]> {
    try {
      return await this.prismaService.client.team.findMany(params)
    } catch (error) {
      this.loggerService.error(
        "An error occurred in fetching multiple teams with the provided filters.",
        TeamsService.name,
      )
      throw error
    }
  }

  async count(params: { where?: Prisma.TeamWhereInput }): Promise<number> {
    return await this.prismaService.client.team.count(params)
  }

  /**
   * Retrieves a single team based on the unique identifier provided.
   * @param teamWhereUniqueInput {Prisma.UserWhereUniqueInput} The unique identifier of the team retrieve.
   * @returns {Promise<Team | null>} A Promise that resolves to the team if found, or null if no team matches the unique identifier.
   * @throws {any} Throws an error if there is an issue while fetching the team based on the unique identifier.
   */
  async findOne(
    teamWhereUniqueInput: Prisma.TeamWhereUniqueInput,
  ): Promise<Team | null> {
    try {
      return await this.prismaService.client.team.findUnique({
        where: teamWhereUniqueInput,
      })
    } catch (error) {
      this.loggerService.error(
        "An error occurred when fetching a single team based on the unique constraints.",
        TeamsService.name,
      )
      throw error
    }
  }

  /**
   * Updates a team with the provided data based on the unique identifier.
   *
   * @param params {Object} The data and unique identifier for updating the team.
   * @param params.data {Prisma.TeamUpdateInput} The data to update the team.
   * @param params.where {Prisma.TeamWhereUniqueInput} The unique identifier of the team to update.
   * @returns {Promise<Team | null>} A Promise that resolves to the updated team if successful, or null if no team was updated.
   * @throws {any} Throws an error if there is an issue while updating the team.
   */
  async update(params: {
    data: Prisma.TeamUpdateInput
    where: Prisma.TeamWhereUniqueInput
  }): Promise<Team | null> {
    try {
      return await this.prismaService.client.team.update(params)
    } catch (error) {
      this.loggerService.error(
        "An error occurred when attempting to update the specified team.",
      )
      throw error
    }
  }

  /**
   * Removes a team based on the unique identifier provided.
   *
   * @param where {Prisma.TeamWhereUniqueInput} The unique identifier of the team to remove.
   * @returns {Promise<Team | null>} A Promise that resolves to the removed team if successful,
   * or null if no team was removed.
   * @throws {any} Throws an error if there is an issue while removing the team.
   */
  async remove(where: Prisma.TeamWhereUniqueInput): Promise<Team | null> {
    return await this.prismaService.client.team.delete({ where })
  }
}
