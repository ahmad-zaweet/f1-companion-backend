import { PartialType } from '@nestjs/swagger';
import { CreateTeamsDriversLineupBodyDto } from './create-teams-drivers-lineup.body.dto';

export class UpdateTeamsDriversLineupBodyDto extends PartialType(
  CreateTeamsDriversLineupBodyDto,
) {}
