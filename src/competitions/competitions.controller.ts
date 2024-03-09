import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { CompetitionsService } from './competitions.service';
import { AuthenticatedGuard } from '../auth/auth-guards/authenticated.guard';
import { GetCompetitionsDto } from './dto/get-competitions.dto';
import { RolesGuard } from '../auth/roles.guard';
import { CompetitionEntity } from './entities/competition.entity';
import { GetCompetitionParams } from './dto/params/get-competiton.params';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { CreateCompetitionDto } from './dto/create-competition.dto';
import { UpdateCompetitionDto } from './dto/update-competition.dto';

@Controller('competitions')
export class CompetitionsController {
  constructor(private readonly competitionsService: CompetitionsService) {}

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createCompetition(
    @Body() createCompetitionDto: CreateCompetitionDto,
  ): Promise<CompetitionEntity> {
    return new CompetitionEntity(
      await this.competitionsService.create(createCompetitionDto),
    );
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getCompetitions(
    @Query() query: GetCompetitionsDto,
  ): Promise<CompetitionEntity[]> {
    const { skip, take, city, country } = query;

    const filters = {
      ...(city && { city: { contains: city, not: null } }),
      ...(country && { country: { contains: country, not: null } }),
    };

    const competitions = await this.competitionsService.findMany({
      skip: skip,
      take: take,
      where: filters,
    });
    return competitions.map(
      (competition) => new CompetitionEntity(competition),
    );
  }

  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(':competitionID')
  async getCompetitionByID(
    @Param() params: GetCompetitionParams,
  ): Promise<CompetitionEntity> {
    const competition = await this.competitionsService.findOne({
      where: {
        id: params.competitionID,
      },
    });

    if (!competition) {
      throw new NotFoundException(
        `No competition was found with the specified ID '${params.competitionID}'`,
      );
    }
    return new CompetitionEntity(competition);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(':competitionID')
  async updateCompetition(
    @Param() params: GetCompetitionParams,
    @Body() updateCompetitionDto: UpdateCompetitionDto,
  ): Promise<CompetitionEntity> {
    const { competitionID } = params;
    const competition = await this.competitionsService.update({
      data: updateCompetitionDto,
      where: {
        id: competitionID,
      },
    });

    if (!competition)
      throw new NotFoundException(
        `No competition was found with the specified ID '${competitionID}'`,
      );

    return new CompetitionEntity(competition);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(':competitionID')
  async deleteCompetition(
    @Param() params: GetCompetitionParams,
  ): Promise<CompetitionEntity> {
    const { competitionID } = params;

    const competition = await this.competitionsService.remove({
      id: competitionID,
    });

    if (!competition)
      throw new NotFoundException(
        `No competition was found with the specified ID '${competitionID}'`,
      );
    return new CompetitionEntity(competition);
  }
}
