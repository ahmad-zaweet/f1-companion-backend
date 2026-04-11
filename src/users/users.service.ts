import { Inject, Injectable, Logger, LoggerService } from "@nestjs/common"
import * as argon2 from "argon2"
import { Prisma, User } from "@/generated/prisma/client"
import { PrismaService } from "../common/prisma.service"

/**
 * Service responsible for handling user-related operations such as creating, finding, updating, and deleting users.
 * Utilizes PrismaService for interacting with the database and LoggerService for logging.
 */
@Injectable()
export class UsersService {
  constructor(
    private readonly prismaService: PrismaService,
    @Inject(Logger) private readonly loggerService: LoggerService,
  ) {}

  /**
   * Creates a new user with the provided user data.
   *
   * @param createUserData {Prisma.UserCreateInput} The data for creating the new user, including username, password, name, and role.
   * @returns {Promise<User>} A Promise that resolves to the newly created user.
   * @throws {any} Throws an error if there is a unique constraint violation for the username
   * or if an unknown error occurs during user creation.
   */

  async createUser(createUserData: Prisma.UserCreateInput): Promise<User> {
    const { username, password, name, role } = createUserData
    const hashedPassword = await argon2.hash(password)
    this.loggerService.log(
      `Password hashing complete for user: ${username}.`,
      UsersService.name,
    )

    createUserData = {
      username: username,
      password: hashedPassword,
      name: name,
      role: role,
    }

    try {
      this.loggerService.log(
        `Creating a new user with username: ${createUserData.username}`,
        UsersService.name,
      )

      const newUser = await this.prismaService.client.user.create({
        data: createUserData,
      })
      this.loggerService.log(
        `User created successfully: ${newUser.username}`,
        UsersService.name,
      )
      return newUser
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          this.loggerService.warn(
            `Cannot create user due to a unique constraint violation, a new user cannot be created with the provided username ${username}.`,
            UsersService.name,
          )
          throw error
        }
      }
      this.loggerService.error(
        `An unknown error occurred in creating the user with the provided data.`,
        UsersService.name,
      )
      throw error
    }
  }

  /**
   * Retrieves multiple users based on the provided parameters.
   *
   * @param params {Object} The parameters for filtering, skipping, taking, ordering, and cursor positioning.
   * @param params.skip {number} The number of records to skip.
   * @param params.take {number} The number of records to take.
   * @param params.cursor {Prisma.UserWhereUniqueInput} The cursor for finding records after a specific record.
   * @param params.where {Prisma.UserWhereInput} The conditions to filter the users.
   * @param params.orderBy {Prisma.UserOrderByWithAggregationInput} The field and order to use for sorting the users.
   * @returns {Promise<User[]>} A Promise that resolves to an array of users based on the provided parameters.
   * @throws {any} Throws an error if there is an issue while fetching multiple users.
   */
  async findMany(params: {
    skip?: number
    take?: number
    cursor?: Prisma.UserWhereUniqueInput
    where?: Prisma.UserWhereInput
    orderBy?: Prisma.UserOrderByWithAggregationInput
  }): Promise<User[]> {
    const { skip, take, cursor, where, orderBy } = params
    try {
      return await this.prismaService.client.user.findMany({
        skip,
        take,
        cursor,
        where,
        orderBy,
      })
    } catch (error) {
      this.loggerService.error(
        "An error occurred in fetching multiple users.",
        UsersService.name,
      )
      throw error
    }
  }

  async count(params: { where?: Prisma.UserWhereInput }): Promise<number> {
    return await this.prismaService.client.user.count(params)
  }

  /**
   * Retrieves a single user based on the unique identifier provided.
   *
   * @param userWhereUniqueInput {Prisma.UserWhereUniqueInput} The unique identifier of the user to retrieve.
   * @returns {Promise<User | null>} A Promise that resolves to the user if found, or null if no user matches the unique identifier.
   * @throws {any} Throws an error if there is an issue while fetching the user based on the unique identifier.
   */
  async findOne(
    userWhereUniqueInput: Prisma.UserWhereUniqueInput,
  ): Promise<User | null> {
    try {
      return await this.prismaService.client.user.findUnique({
        where: userWhereUniqueInput,
      })
    } catch (error) {
      this.loggerService.error(
        "An error occurred when fetching a single user based on the unique constraints.",
        UsersService.name,
      )
      throw error
    }
  }

  /**
   * Updates a user based on the provided data and unique identifier.
   *
   * @param params The parameters for updating the user.
   * @param params.data The data to update the user with, including fields like username, password, name, and role.
   * @param params.where The unique identifier of the user to be updated.
   * @returns A Promise that resolves to the updated user if found and updated,
   * or null if no user was found with the provided unique identifier.
   * @throws {any} Throws an error if there is an issue while updating the user.
   */
  async updateUser(params: {
    data: Prisma.UserUpdateInput
    where: Prisma.UserWhereUniqueInput
  }): Promise<User | null> {
    try {
      return await this.prismaService.client.user.update(params)
    } catch (error) {
      this.loggerService.error(
        "An error occurred when attempting to update the specified user.",
      )
      throw error
    }
  }

  /**
   * Deletes a user based on the provided unique identifier.
   *
   * @param where {Prisma.UserWhereUniqueInput} The unique identifier of the user to be deleted.
   * @returns {Promise<User | null>} A Promise that resolves to the deleted user if found and deleted,
   * or null if no user was found with the provided unique identifier.
   * @throws {any} Throws an error if there is an issue while attempting to delete the user.
   */
  async deleteUser(where: Prisma.UserWhereUniqueInput): Promise<User | null> {
    try {
      return await this.prismaService.client.user.delete({ where })
    } catch (error) {
      this.loggerService.error(
        "An error occurred when attempting to delete user.",
        UsersService.name,
      )
      throw error
    }
  }
}
