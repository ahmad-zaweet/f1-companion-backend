import { ApiProperty } from "@nestjs/swagger"
import { Driver } from "@/generated/prisma/client"

export class FastestLapEntity implements Partial<FastestLapEntity> {
  /**
   * Represents a FastestLapEntity.
   */
  constructor(partialFastestLap: Partial<FastestLapEntity>) {
    /**
     * Constructs a new instance of the FastestLapEntity class.
     *
     * @param partialFastestLap - The partial object used to initialize the FastestLapEntity instance.
     */
    Object.assign(this, partialFastestLap)
  }

  @ApiProperty()
  id: number

  @ApiProperty()
  driver: Driver
}
