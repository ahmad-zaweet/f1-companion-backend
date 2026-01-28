import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export abstract class BaseGetEntitiesDto {
  @ApiPropertyOptional({
    name: 'skip',
    description:
      'Defines the offset from the beginning of the array of entities. It specifies how many entities should be skipped before starting to return the results.',
    example: 6,
  })
  @IsOptional()
  @IsInt()
  skip?: number;

  @ApiPropertyOptional({
    name: 'take',
    description:
      'Specifies the number of entities to retrieve. A positive integer fetches the first *n* entities, a negative integer fetches the last *n* entities.',
    example: 3,
  })
  @IsOptional()
  @IsInt()
  take?: number;

  @ApiPropertyOptional({
    name: 'sortOrder',
    description:
      'Specifies the direction of sorting the results. It can be `asc` (ascending) for sorting from the lowest to the highest value, or `desc` (descending) for sorting from the highest to the lowest value.',
    enum: SortOrder,
    default: SortOrder.ASC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.ASC;
}
