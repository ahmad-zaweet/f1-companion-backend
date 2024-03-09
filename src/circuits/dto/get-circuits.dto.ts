import { Prisma } from '@prisma/client';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { BaseGetEntitiesDto } from '../../base-dto/base-get-entities.dto';

const CURRENT_YEAR: number = new Date().getUTCFullYear();

const columnsNames = Prisma.dmmf.datamodel.models
  .find((model) => model.name === 'Circuit')!
  .fields.map((field) => field.name);

export class GetCircuitsDto extends BaseGetEntitiesDto {
  @IsOptional()
  @IsNotEmpty()
  @IsBoolean()
  includeCompetition?: boolean = false;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(new RegExp(/[\p{Letter}\p{Mark}-]+/gu))
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrix?: number;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrixBefore?: number;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  firstGrandPrixAfter?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  laps?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  lapsMoreThan?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Min(1)
  @Max(100)
  lapsLessThan?: number;
}
