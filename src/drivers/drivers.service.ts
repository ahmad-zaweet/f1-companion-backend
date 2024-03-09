import { Injectable } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';
import { Driver, Prisma } from '@prisma/client';
import { DriverWithNationalityAndCountry } from './types/driver-with-nationality-and-country';

@Injectable()
export class DriversService {
  constructor(private readonly prismaService: PrismaService) {}

  create(createDriverData: Prisma.DriverCreateInput): Promise<Driver> {
    return this.prismaService.driver.create({ data: createDriverData });
  }

  findMany(params: {
    skip?: number;
    take?: number;
    include?: Prisma.DriverInclude;
    cursor?: Prisma.DriverWhereUniqueInput;
    where?: Prisma.DriverWhereInput;
    orderBy?: Prisma.DriverOrderByWithAggregationInput;
  }): Promise<Driver[]> {
    return this.prismaService.driver.findMany(params);
  }

  findOne(params: {
    where: Prisma.DriverWhereUniqueInput;
    include?: Prisma.DriverInclude;
  }): Promise<Driver | DriverWithNationalityAndCountry | null> {
    return this.prismaService.driver.findUnique(params);
  }

  update(params: {
    data: Prisma.DriverUpdateInput;
    where: Prisma.DriverWhereUniqueInput;
  }): Promise<Driver | null> {
    return this.prismaService.driver.update(params);
  }

  remove(where: Prisma.DriverWhereUniqueInput): Promise<Driver | null> {
    return this.prismaService.driver.delete({ where });
  }
}
