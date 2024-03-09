import { IsIn, IsInt, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export abstract class BaseGetEntitiesDto {
  @ApiProperty({
    name: 'skip',
    required: false,

  })
  @IsOptional()
  @IsInt()
  skip?: number;

  @IsOptional()
  @IsInt()
  take?: number;

  @IsOptional()
  @IsIn(['desc', 'asc'])
  sortOrder?: string = 'asc';
}
