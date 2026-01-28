import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class GetCompetitionParams {
  @IsInt()
  @ApiProperty({
    description: 'The unique identifier of the competition',
    example: 1,
  })
  competitionID: number;
}
