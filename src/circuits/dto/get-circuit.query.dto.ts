import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsNotEmpty, IsOptional } from "class-validator"

export class GetCircuitQueryDto {
  @ApiPropertyOptional({
    description:
      "A `boolean` that specifies whether the competition are to be included in the response or not.",
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  includeCompetition: boolean = false
}
