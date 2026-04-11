import { Injectable, NotFoundException } from "@nestjs/common"
import * as argon2 from "argon2"
import { User } from "@/generated/prisma/client"

import { UsersService } from "../users/users.service"

/**
 * The AuthService class is responsible for handling user authentication and validation.
 * It interacts with the UsersService class to retrieve user information and verify passwords.
 *
 */
@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  /**
   * Validates a user's credentials.
   *
   * @param username - The username of the user.
   * @param pass - The password of the user.
   *
   * @returns A Promise that resolves to the user object if the credentials are valid, or null otherwise.

   * @throws NotFoundException if no user is found with the specified username.
   */
  async validateUser(
    username: string,
    pass: string,
  ): Promise<Omit<User, "password"> | null> {
    const user = await this.usersService.findOne({ username: username })
    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified username '${username}'.`,
      )
    }
    const isPasswordValid = await argon2.verify(user.password, pass)
    if (user && isPasswordValid) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = user
      return result
    }
    return null
  }
}
