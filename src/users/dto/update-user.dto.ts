import { ApiProperty } from "@nestjs/swagger"
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator"
import { Role } from "@/generated/prisma/client"

export class UpdateUserDto {
  @ApiProperty({
    example: "JohnDoe",
    type: String,
    minLength: 3,
    maxLength: 80,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(80)
  username?: string

  @ApiProperty({
    example: "John Doe",
    type: String,
    minLength: 3,
    maxLength: 80,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(80)
  name?: string

  @IsEnum(Role)
  @IsOptional()
  @IsNotEmpty()
  role?: Role
}
