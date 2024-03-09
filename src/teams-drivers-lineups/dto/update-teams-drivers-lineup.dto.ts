import { PartialType } from '@nestjs/swagger';
import { CreateTeamsDriversLineupDto } from './create-teams-drivers-lineup.dto';

export class UpdateTeamsDriversLineupDto extends PartialType(CreateTeamsDriversLineupDto) {}
