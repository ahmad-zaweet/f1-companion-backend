import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { BaseGetEntitiesDto } from '../../base-dto/base-get-entities.dto';

export class GetCompetitionsDto extends BaseGetEntitiesDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  country?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;
}
