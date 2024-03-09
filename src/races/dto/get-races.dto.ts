import { BaseGetEntitiesDto } from '../../base-dto/base-get-entities.dto';
import { Prisma, Status, Type } from '@prisma/client';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

const columnsNames: string[] = Prisma.dmmf.datamodel.models
  .find((model) => model.name === 'Race')!
  .fields.map((field) => field.name);

const CURRENT_YEAR: number = new Date().getUTCFullYear();

export class GetRacesDto extends BaseGetEntitiesDto {
  @IsOptional()
  @IsBoolean()
  includeCompetition: boolean = false;

  @IsOptional()
  @IsBoolean()
  includeCircuit: boolean = false;

  @IsOptional()
  @IsBoolean()
  includeFastestLap: boolean = true;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  season?: number;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  seasonBefore?: number;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(CURRENT_YEAR)
  seasonAfter?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @IsEnum(Type)
  type?: Type;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999.999)
  distance?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999.999)
  distanceLessThan?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99_999.999)
  distanceMoreThan?: number;

  @IsOptional()
  @IsDate()
  date?: Date;

  @IsOptional()
  @IsDate()
  dateAfter?: Date;

  @IsOptional()
  @IsDate()
  dateBefore?: Date;

  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string;
}
