import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, IsPositive } from "class-validator"

/**
 * Data Transfer Object for driver head-to-head comparison query parameters.
 */
export class CompareDriversQueryDto {
  @ApiProperty({
    type: Number,
    description: "The unique identifier of the first driver.",
  })
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  driverA: number

  @ApiProperty({
    type: Number,
    description: "The unique identifier of the second driver.",
  })
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  driverB: number
}
