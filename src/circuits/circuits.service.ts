import { Injectable } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';
import { Circuit, Prisma } from '@prisma/client';

@Injectable()
export class CircuitsService {
  constructor(private readonly prismaService: PrismaService) {
  }

  async create(createCircuitData: Prisma.CircuitCreateInput): Promise<Circuit> {
    return this.prismaService.circuit.create({
      data: createCircuitData,
    });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    include?: Prisma.CircuitInclude;
    cursor?: Prisma.CircuitWhereUniqueInput;
    where?: Prisma.CircuitWhereInput;
    orderBy?: Prisma.CircuitOrderByWithAggregationInput;
  }): Promise<Circuit[]> {
    return this.prismaService.circuit.findMany(params);
  }

  async findOne(params: {
    where: Prisma.CircuitWhereUniqueInput;
    include?: Prisma.CircuitInclude;
  }): Promise<Circuit | null> {
    return this.prismaService.circuit.findUnique(params);
  }

  async update(params: {
    data: Prisma.CircuitUpdateInput;
    where: Prisma.CircuitWhereUniqueInput;
  }): Promise<Circuit | null> {
    return this.prismaService.circuit.update(params);
  }

  async remove(params: {
    where: Prisma.CircuitWhereUniqueInput
  }): Promise<Circuit | null> {
    return this.prismaService.circuit.delete(params);
  }
}
