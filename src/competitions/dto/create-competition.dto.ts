import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCompetitionDto {
  @IsInt()
  @IsNotEmpty()
  id: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  @ApiProperty({
    description:
      'The official name of the Grand Prix. Length must not exceed 100 characters.',
    example: 'Australian Grand Prix',
    minLength: 1,
    maxLength: 100,
  })
  name: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  @Matches(/^[A-Z]/, { message: 'City must start with a capital letter' })
  @ApiPropertyOptional({
    description: 'The city where the Grand Prix is held',
    example: 'Melbourne',
    minLength: 1,
    maxLength: 100,
    pattern: '^[A-Z].*',
  })
  city?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  @Matches(/^[A-Z]/, { message: 'Country must start with a capital letter' })
  @ApiPropertyOptional({
    description: 'The country where the Grand Prix is held',
    example: 'Australia',
    minLength: 1,
    maxLength: 100,
    pattern: '^[A-Z].*',
  })
  country?: string;
}
