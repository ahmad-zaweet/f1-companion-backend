import { IsDefined, IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class GetDriverParams {
  @IsDefined()
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  driverID: number;
}
