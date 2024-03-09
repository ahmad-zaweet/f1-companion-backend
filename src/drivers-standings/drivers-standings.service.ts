import { Injectable } from '@nestjs/common';
import { CreateDriversStandingDto } from './dto/create-drivers-standing.dto';
import { UpdateDriversStandingDto } from './dto/update-drivers-standing.dto';

@Injectable()
export class DriversStandingsService {
  create(createDriversStandingDto: CreateDriversStandingDto) {
    return 'This action adds a new driversStanding';
  }

  findAll() {
    return `This action returns all driversStandings`;
  }

  findOne(id: number) {
    return `This action returns a #${id} driversStanding`;
  }

  update(id: number, updateDriversStandingDto: UpdateDriversStandingDto) {
    return `This action updates a #${id} driversStanding`;
  }

  remove(id: number) {
    return `This action removes a #${id} driversStanding`;
  }
}
