import { Injectable } from '@nestjs/common';
import { Prisma, Team } from '@prisma/client';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class TeamsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(createTeamData: Prisma.TeamCreateInput): Promise<Team> {
    return this.prismaService.team.create({
      data: createTeamData,
    });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.TeamWhereUniqueInput;
    where?: Prisma.TeamWhereInput;
    orderBy?: Prisma.TeamOrderByWithAggregationInput;
  }): Promise<Team[]> {
    return this.prismaService.team.findMany(params);
  }

  async findOne(
    teamWhereUniqueInput: Prisma.TeamWhereUniqueInput,
  ): Promise<Team | null> {
    return this.prismaService.team.findUnique({ where: teamWhereUniqueInput });
  }

  async update(params: {
    data: Prisma.TeamUpdateInput;
    where: Prisma.TeamWhereUniqueInput;
  }): Promise<Team | null> {
    return this.prismaService.team.update(params);
  }

  async remove(where: Prisma.TeamWhereUniqueInput): Promise<Team | null> {
    return this.prismaService.team.delete({ where });
  }
}
