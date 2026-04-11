import { Injectable } from "@nestjs/common"
import { Prisma, Race } from "@prisma/client"
import { PrismaService } from "nestjs-prisma"

@Injectable()
export class RacesService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(createRaceData: Prisma.RaceCreateInput): Promise<Race> {
    return await this.prismaService.race.create({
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
    return await this.prismaService.race.findMany(params)
  }

  async findOne(params: {
    where: Prisma.RaceWhereUniqueInput
    include?: Prisma.RaceInclude
  }): Promise<Race | null> {
    return await this.prismaService.race.findUnique(params)
  }

  async update(params: {
    data: Prisma.RaceUpdateInput
    where: Prisma.RaceWhereUniqueInput
  }): Promise<Race | null> {
    return await this.prismaService.race.update(params)
  }

  async remove(where: Prisma.RaceWhereUniqueInput): Promise<Race | null> {
    return await this.prismaService.race.delete({ where })
  }
}
