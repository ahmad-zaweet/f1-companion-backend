import { Injectable } from '@nestjs/common';
import { CreateTeamsDriversLineupDto } from './dto/create-teams-drivers-lineup.dto';
import { UpdateTeamsDriversLineupDto } from './dto/update-teams-drivers-lineup.dto';

@Injectable()
export class TeamsDriversLineupsService {
  create(createTeamsDriversLineupDto: CreateTeamsDriversLineupDto) {
    return 'This action adds a new teamsDriversLineup';
  }

  findAll() {
    return `This action returns all teamsDriversLineups`;
  }

  findOne(id: number) {
    return `This action returns a #${id} teamsDriversLineup`;
  }

  update(id: number, updateTeamsDriversLineupDto: UpdateTeamsDriversLineupDto) {
    return `This action updates a #${id} teamsDriversLineup`;
  }

  remove(id: number) {
    return `This action removes a #${id} teamsDriversLineup`;
  }
}
