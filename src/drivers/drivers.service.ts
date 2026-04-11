import { Injectable } from "@nestjs/common"
import { Driver, Prisma } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"
import { DriverWithNationalityAndCountry } from "./types/driver-with-nationality-and-country"

@Injectable()
export class DriversService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(createDriverData: Prisma.DriverCreateInput): Promise<Driver> {
    return await this.prismaService.client.driver.create({
      data: createDriverData,
    })
  }

  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.DriverInclude
    cursor?: Prisma.DriverWhereUniqueInput
    where?: Prisma.DriverWhereInput
    orderBy?: Prisma.DriverOrderByWithAggregationInput
  }): Promise<Driver[]> {
    return await this.prismaService.client.driver.findMany(params)
  }

  async count(params: { where?: Prisma.DriverWhereInput }): Promise<number> {
    return await this.prismaService.client.driver.count(params)
  }

  async findOne(params: {
    where: Prisma.DriverWhereUniqueInput
    include?: Prisma.DriverInclude
  }): Promise<Driver | DriverWithNationalityAndCountry | null> {
    return await this.prismaService.client.driver.findUnique(params)
  }

  async update(params: {
    data: Prisma.DriverUpdateInput
    where: Prisma.DriverWhereUniqueInput
  }): Promise<Driver | null> {
    return await this.prismaService.client.driver.update(params)
  }

  async remove(where: Prisma.DriverWhereUniqueInput): Promise<Driver | null> {
    return await this.prismaService.client.driver.delete({ where })
  }
}
