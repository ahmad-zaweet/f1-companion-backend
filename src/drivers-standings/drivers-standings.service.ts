import { Injectable } from "@nestjs/common"
import { DriverStandings, Prisma } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"

@Injectable()
/**
 * DriversStandingsService is a service class that provides CRUD operations for the DriverStandings entity.
 * It interacts with the PrismaService to perform database operations.
 *
 */
export class DriversStandingsService {
  /**
   * Creates an instance of DriversStandingsService.
   * @param prismaService The PrismaService instance.
   */
  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Creates a new DriverStandings record in the database.
   *
   * @param createDriversStandingData The data for creating the DriverStandings record.
   * @returns A Promise that resolves to the created DriverStandings record.
   */
  async create(
    createDriversStandingData: Prisma.DriverStandingsCreateInput,
  ): Promise<DriverStandings> {
    return await this.prismaService.client.driverStandings.create({
      data: createDriversStandingData,
    })
  }

  /**
   * Retrieves multiple DriverStandings records from the database.
   *
   * @param params The parameters for the retrieval operation.
   * @param params.skip Optional. The number of records to skip.
   * @param params.take Optional. The number of records to take.
   * @param params.include Optional. The related entities to include.
   * @param params.cursor Optional. The cursor to start from.
   * @param params.where Optional. The conditions to filter by.
   * @param params.orderBy Optional. The ordering criteria.
   *
   * @returns A Promise that resolves to an array of DriverStandings records.
   */
  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.DriverStandingsInclude
    cursor?: Prisma.DriverStandingsWhereUniqueInput
    where?: Prisma.DriverStandingsWhereInput
    orderBy?: Prisma.DriverStandingsOrderByWithAggregationInput
  }): Promise<DriverStandings[]> {
    return await this.prismaService.client.driverStandings.findMany(params)
  }

  async count(params: {
    where?: Prisma.DriverStandingsWhereInput
  }): Promise<number> {
    return await this.prismaService.client.driverStandings.count(params)
  }

  /**
   * Retrieves a single DriverStandings record from the database.
   *
   * @param params The parameters for the retrieval operation.
   * @param params.where The unique identifier of the record to retrieve.
   * @param params.include Optional. The related entities to include.
   *
   * @returns A Promise that resolves to the retrieved record, or null if not found.
   */
  async findOne(params: {
    where: Prisma.DriverStandingsWhereUniqueInput
    include?: Prisma.DriverStandingsInclude
  }): Promise<DriverStandings | null> {
    return await this.prismaService.client.driverStandings.findUnique(params)
  }

  /**
   * Updates a DriverStandings record in the database.
   *
   * @param params The parameters for the update operation.
   * @param params.data The data to update the record with.
   * @param params.where The unique identifier of the record to update.
   *
   * @returns A Promise that resolves to the updated record, or null if not found.
   */
  async update(params: {
    data: Prisma.DriverStandingsUpdateInput
    where: Prisma.DriverStandingsWhereUniqueInput
  }): Promise<DriverStandings | null> {
    return await this.prismaService.client.driverStandings.update(params)
  }

  /**
   * Removes a DriverStandings record from the database.
   *
   * @param params The parameters for the removal operation.
   * @param params.where The unique identifier of the record to remove.
   * @returns A Promise that resolves to the removed record, or null if not found.
   */
  async remove(params: {
    where: Prisma.DriverStandingsWhereUniqueInput
  }): Promise<DriverStandings | null> {
    return await this.prismaService.client.driverStandings.delete(params)
  }
}
