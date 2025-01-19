import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { DriversStandingsService } from './drivers-standings.service';
import { CreateDriversStandingDto } from './dto/create-drivers-standing.dto';
import { UpdateDriversStandingDto } from './dto/update-drivers-standing.dto';

@Controller('drivers-standings')
export class DriversStandingsController {
  constructor(
    private readonly driversStandingsService: DriversStandingsService,
  ) {}

  @Post()
  create(@Body() createDriversStandingDto: CreateDriversStandingDto) {
    return this.driversStandingsService.create(createDriversStandingDto);
  }

  @Get()
  findAll() {
    return this.driversStandingsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.driversStandingsService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDriversStandingDto: UpdateDriversStandingDto,
  ) {
    return this.driversStandingsService.update(+id, updateDriversStandingDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.driversStandingsService.remove(+id);
  }
}
