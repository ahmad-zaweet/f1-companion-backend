import { Injectable } from "@nestjs/common"
import { Prisma, Race } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"

@Injectable()
export class RacesService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(createRaceData: Prisma.RaceCreateInput): Promise<Race> {
    return await this.prismaService.client.race.create({
      data: { ...createRaceData },
    })
  }

  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.RaceInclude
    cursor?: Prisma.RaceWhereUniqueInput
    where?: Prisma.RaceWhereInput
    orderBy?: Prisma.RaceOrderByWithAggregationInput
  }): Promise<Race[]> {
    return await this.prismaService.client.race.findMany(params)
  }

  async count(params: { where?: Prisma.RaceWhereInput }): Promise<number> {
    return await this.prismaService.client.race.count(params)
  }

  async findOne(params: {
    where: Prisma.RaceWhereUniqueInput
    include?: Prisma.RaceInclude
  }): Promise<Race | null> {
    return await this.prismaService.client.race.findUnique(params)
  }

  async update(params: {
    data: Prisma.RaceUpdateInput
    where: Prisma.RaceWhereUniqueInput
  }): Promise<Race | null> {
    return await this.prismaService.client.race.update(params)
  }

  async remove(where: Prisma.RaceWhereUniqueInput): Promise<Race | null> {
    return await this.prismaService.client.race.delete({ where })
  }
}
