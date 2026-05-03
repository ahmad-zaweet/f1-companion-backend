import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, IsPositive } from "class-validator"

/**
 * Data Transfer Object for driver-specific analytics route parameters.
 */
export class DriverAnalyticsParams {
  @ApiProperty({
    type: Number,
    description: "The unique identifier of the driver.",
  })
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  driverID: number
}
