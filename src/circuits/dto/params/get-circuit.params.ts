import { IsDefined, IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class GetCircuitParams {
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  readonly circuitID: number;
}
