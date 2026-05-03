import { ApiProperty } from "@nestjs/swagger"

class BadRequestResponse {
  @ApiProperty({ example: "Validation failed" })
  message: string

  @ApiProperty({ example: "Bad Request" })
  error: string

  @ApiProperty({ example: 400 })
  statusCode: number = 400
}

class ForbiddenResponse {
  @ApiProperty({ example: "Forbidden resource" })
  message: string

  @ApiProperty({ example: "Forbidden" })
  error: string

  @ApiProperty({
    readOnly: true,
    example: 403,
  })
  statusCode: number = 403
}

class NotFoundResponse {
  @ApiProperty({ example: "Not Found" })
  message: string

  @ApiProperty({ example: "Not Found" })
  error: string

  @ApiProperty({ example: 404 })
  statusCode: number = 404
}

class InternalServerErrorResponse {
  @ApiProperty({ example: "Internal server error" })
  message: string

  @ApiProperty({ example: "Internal Server Error" })
  error: string

  @ApiProperty({ example: 500 })
  statusCode: number = 500
}

export {
  BadRequestResponse,
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
}
