import { PartialType } from '@nestjs/swagger';
import { CreateTeamStandingBodyDto } from './create-team-standing.body.dto';

export class UpdateTeamStandingBodyDto extends PartialType(
  CreateTeamStandingBodyDto,
) {}
