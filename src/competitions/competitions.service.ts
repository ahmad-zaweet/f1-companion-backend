import { Injectable } from "@nestjs/common"
import { PrismaService } from "@/common/prisma.service"
import { Competition, Prisma } from "@/generated/prisma/client"

@Injectable()
export class CompetitionsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(
    createCompetitionData: Prisma.CompetitionCreateInput,
  ): Promise<Competition> {
    return await this.prismaService.client.competition.create({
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
    return await this.prismaService.client.competition.findMany(params)
  }

  async count(params: {
    where?: Prisma.CompetitionWhereInput
  }): Promise<number> {
    return await this.prismaService.client.competition.count(params)
  }

  async findOne(params: {
    where: Prisma.CompetitionWhereUniqueInput
    include?: Prisma.CompetitionInclude
  }): Promise<Competition | null> {
    return await this.prismaService.client.competition.findUnique(params)
  }

  async update(params: {
    data: Prisma.CompetitionUpdateInput
    where: Prisma.CompetitionWhereUniqueInput
  }): Promise<Competition | null> {
    return await this.prismaService.client.competition.update(params)
  }

  async remove(
    where: Prisma.CompetitionWhereUniqueInput,
  ): Promise<Competition | null> {
    return await this.prismaService.client.competition.delete({ where })
  }
}
