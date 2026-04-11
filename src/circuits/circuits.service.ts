import { Injectable } from "@nestjs/common"

import { Circuit, Prisma } from "@/generated/prisma/client"

import { PrismaService } from "../common/prisma.service"

@Injectable()
export class CircuitsService {
  /**
   * CircuitsService is a service class that provides CRUD operations for the Circuit entity.
   * It interacts with the PrismaService to perform database operations.
   *
   */

  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Creates a new Circuit in the database.
   *
   * @param createCircuitData - The data for creating the Circuit.
   * @returns {Promise<Circuit>} - A Promise that resolves to the created Circuit.
   */
  async create(createCircuitData: Prisma.CircuitCreateInput): Promise<Circuit> {
    return await this.prismaService.client.circuit.create({
      data: createCircuitData,
    })
  }

  /**
   * Retrieves multiple Circuit entities from the database.
   *
   * @param params - The parameters for the retrieval operation.
   * @param params.skip - Optional. The number of Circuit entities to skip.
   * @param params.take - Optional. The number of Circuit entities to take.
   * @param params.include - Optional. The related entities to include in the result.
   * @param params.cursor - Optional. The unique identifier of the Circuit entity to start the retrieval from.
   * @param params.where - Optional. The conditions to filter the Circuit entities by.
   * @param params.orderBy - Optional. The order in which the Circuit entities should be returned.
   *
   * @returns {Promise<Circuit[]>} - A Promise that resolves to an array of Circuit entities.
   */
  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.CircuitInclude
    cursor?: Prisma.CircuitWhereUniqueInput
    where?: Prisma.CircuitWhereInput
    orderBy?: Prisma.CircuitOrderByWithAggregationInput
  }): Promise<Circuit[]> {
    return await this.prismaService.client.circuit.findMany(params)
  }

  async count(params: { where?: Prisma.CircuitWhereInput }): Promise<number> {
    return await this.prismaService.client.circuit.count(params)
  }

  /**
   * Retrieves a single Circuit from the database.
   *
   * @param params - The parameters for the retrieval operation.
   * @param params.where - The unique identifier of the Circuit to be retrieved.
   * @param params.include - Optional. The related entities to include in the result.
   *
   * @returns {Promise<Circuit | null>} - A Promise that resolves to the retrieved Circuit, or null if the Circuit does not exist.
   */
  async findOne(params: {
    where: Prisma.CircuitWhereUniqueInput
    include?: Prisma.CircuitInclude
  }): Promise<Circuit | null> {
    return await this.prismaService.client.circuit.findUnique(params)
  }

  /**
   * Updates a Circuit in the database.
   *
   * @param params - The parameters for the update operation.
   * @param params.data - The updated data for the Circuit.
   * @param params.where - The unique identifier of the Circuit to be updated.
   *
   * @returns {Promise<Circuit | null>} - A Promise that resolves to the updated Circuit, or null if the Circuit does not exist.
   */
  async update(params: {
    data: Prisma.CircuitUpdateInput
    where: Prisma.CircuitWhereUniqueInput
  }): Promise<Circuit | null> {
    return await this.prismaService.client.circuit.update(params)
  }

  /**
   * Removes a Circuit from the database.
   *
   * @param params - The parameters for the removal operation.
   * @param params.where - The unique identifier of the Circuit to be removed.
   * @returns {Promise<Circuit>} - A Promise that resolves to the removed Circuit, or null if the Circuit does not exist.
   */
  async remove(params: {
    where: Prisma.CircuitWhereUniqueInput
  }): Promise<Circuit | null> {
    return await this.prismaService.client.circuit.delete(params)
  }
}
