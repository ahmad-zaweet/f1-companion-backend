import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class PaginatedResponseDto<T> {
  @ApiProperty({ isArray: true, description: "The array of items" })
  data: T[]

  @ApiProperty({ example: 150, description: "Total number of items" })
  total: number

  @ApiPropertyOptional({
    example: 0,
    description: "Number of skipped items (offset pagination only)",
  })
  skip?: number

  @ApiProperty({ example: 20, description: "Number of items per page" })
  take: number
}
