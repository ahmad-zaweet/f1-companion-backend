import { Injectable } from "@nestjs/common"
import { Competition, Prisma } from "@prisma/client"
import { PrismaService } from "nestjs-prisma"

@Injectable()
export class CompetitionsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(
    createCompetitionData: Prisma.CompetitionCreateInput,
  ): Promise<Competition> {
    return await this.prismaService.competition.create({
      data: createCompetitionData,
    })
  }

  async findMany(params: {
    skip?: number
    take?: number
    include?: Prisma.CompetitionInclude
    cursor?: Prisma.CompetitionWhereUniqueInput
    where?: Prisma.CompetitionWhereInput
    orderBy?: Prisma.CompetitionOrderByWithAggregationInput
  }): Promise<Competition[]> {
    return await this.prismaService.competition.findMany(params)
  }

  async findOne(params: {
    where: Prisma.CompetitionWhereUniqueInput
    include?: Prisma.CompetitionInclude
  }): Promise<Competition | null> {
    return await this.prismaService.competition.findUnique(params)
  }

  async update(params: {
    data: Prisma.CompetitionUpdateInput
    where: Prisma.CompetitionWhereUniqueInput
  }): Promise<Competition | null> {
    return await this.prismaService.competition.update(params)
  }

  async remove(
    where: Prisma.CompetitionWhereUniqueInput,
  ): Promise<Competition | null> {
    return await this.prismaService.competition.delete({ where })
  }
}
