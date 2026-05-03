import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, IsPositive } from "class-validator"

/**
 * Data Transfer Object for season-specific analytics route parameters.
 */
export class SeasonAnalyticsParams {
  @ApiProperty({
    type: Number,
    description: "The F1 season year.",
  })
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  season: number
}
