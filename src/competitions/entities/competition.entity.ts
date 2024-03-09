import { Competition } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CompetitionEntity implements Competition {
  constructor(competition: Competition) {
    Object.assign(this, competition);
  }

  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  country: string | null;

  @ApiPropertyOptional()
  city: string | null;
}
