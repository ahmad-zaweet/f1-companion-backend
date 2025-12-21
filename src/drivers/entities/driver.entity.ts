import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import Decimal from 'decimal.js';
import { DriverWithNationalityAndCountry } from '../types/driver-with-nationality-and-country';

interface HighestRaceFinish {
  position: number;
  number: number;
}

export class DriverEntity implements Omit<
  Partial<DriverWithNationalityAndCountry>,
  'nationalityID' | 'countryID' | 'nationality' | 'country' | 'birthdate'
> {
  constructor(partialDriver: Partial<DriverWithNationalityAndCountry>) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { nationalityID, countryID, ...rest } = partialDriver;
    Object.assign(this, rest);
  }

  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  abbreviation: string;

  @ApiPropertyOptional()
  image?: string;

  @ApiProperty()
  @Transform(({ value }: { value: { name: string } }) => `${value.name}`)
  nationality: string;

  @ApiProperty()
  @Transform(({ value }: { value: { name: string } }) => `${value.name}`)
  country: string;

  @ApiProperty()
  @Transform(
    ({ value }: { value: Date }) => `${value.toISOString().split('T')[0]}`,
  )
  birthdate: string;

  @ApiProperty()
  birthplace: string;

  @ApiProperty()
  number: number;

  @ApiProperty()
  grandsPrixEntered: number;

  @ApiProperty()
  worldChampionships: number;

  @ApiProperty()
  podiums: number;

  @ApiProperty()
  @Transform(
    ({ value }: { value: HighestRaceFinish }) =>
      `${value.position}(x${value.number})`,
  )
  highestRaceFinish: string;

  @ApiProperty()
  highestGridPosition: number;

  @ApiProperty()
  @Transform(({ value }) => Number(value))
  careerPoints: Decimal;
}
