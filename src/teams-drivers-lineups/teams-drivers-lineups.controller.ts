import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { TeamsDriversLineupsService } from './teams-drivers-lineups.service';
import { CreateTeamsDriversLineupDto } from './dto/create-teams-drivers-lineup.dto';
import { UpdateTeamsDriversLineupDto } from './dto/update-teams-drivers-lineup.dto';

@Controller('teams-drivers-lineups')
export class TeamsDriversLineupsController {
  constructor(private readonly teamsDriversLineupsService: TeamsDriversLineupsService) {}

  @Post()
  create(@Body() createTeamsDriversLineupDto: CreateTeamsDriversLineupDto) {
    return this.teamsDriversLineupsService.create(createTeamsDriversLineupDto);
  }

  @Get()
  findAll() {
    return this.teamsDriversLineupsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.teamsDriversLineupsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTeamsDriversLineupDto: UpdateTeamsDriversLineupDto) {
    return this.teamsDriversLineupsService.update(+id, updateTeamsDriversLineupDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.teamsDriversLineupsService.remove(+id);
  }
}
