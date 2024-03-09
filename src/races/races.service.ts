import { Injectable } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';
import { Prisma, Race } from '@prisma/client';

@Injectable()
export class RacesService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(createRaceData: Prisma.RaceCreateInput): Promise<Race> {
    return this.prismaService.race.create({
      data: { ...createRaceData },
    });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    include?: Prisma.RaceInclude;
    cursor?: Prisma.RaceWhereUniqueInput;
    where?: Prisma.RaceWhereInput;
    orderBy?: Prisma.RaceOrderByWithAggregationInput;
  }): Promise<Race[]> {
    return this.prismaService.race.findMany(params);
  }

  findOne(params: {
    where: Prisma.RaceWhereUniqueInput;
    include?: Prisma.RaceInclude;
  }): Promise<Race | null> {
    return this.prismaService.race.findUnique(params);
  }

  update(params: {
    data: Prisma.RaceUpdateInput;
    where: Prisma.RaceWhereUniqueInput;
  }): Promise<Race | null> {
    return this.prismaService.race.update(params);
  }

  remove(where: Prisma.RaceWhereUniqueInput): Promise<Race | null> {
    return this.prismaService.race.delete({ where });
  }
}
