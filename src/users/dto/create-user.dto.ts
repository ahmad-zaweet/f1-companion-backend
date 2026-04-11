import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator"
import { Role } from "@/generated/prisma/client"

export class CreateUserDto {
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  username: string

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string

  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(80)
  name?: string

  @IsEnum(Role)
  @IsOptional()
  role?: Role = "USER"
}
