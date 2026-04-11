import { ApiProperty } from "@nestjs/swagger"
import { Role, User } from "@prisma/client"
import { Exclude } from "class-transformer"
import { v4 as uuidv4 } from "uuid"

export class UserEntity implements User {
  constructor(partialUser: Partial<UserEntity>) {
    Object.assign(this, partialUser)
  }

  @ApiProperty({
    required: true,
    description: "The unique identifier of the user.",
    uniqueItems: true,
    example: uuidv4(),
  })
  id: string

  @ApiProperty({
    required: true,
    description: "The username of the user.",
    uniqueItems: true,
    example: "jane_doe",
  })
  username: string

  @ApiProperty({
    required: false,
    description: "The full name of the user (Optional).",
    example: "Jane Doe",
  })
  name: string | null

  @ApiProperty({
    required: true,
    description: "The role of the user.",
    enum: Role,
    example: Role.USER,
  })
  role: Role

  @ApiProperty({
    required: true,
    description: "The date and time when the user was created.",
  })
  createdAt: Date

  @ApiProperty({
    required: true,
    description: "The date and time when the user was updated.",
  })
  updatedAt: Date

  @Exclude()
  password: string
}
