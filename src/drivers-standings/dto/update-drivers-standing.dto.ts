import { PartialType } from '@nestjs/swagger';
import { CreateDriversStandingDto } from './create-drivers-standing.dto';

export class UpdateDriversStandingDto extends PartialType(
  CreateDriversStandingDto,
) {}
