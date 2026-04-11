import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Inject,
  InternalServerErrorException,
  Logger,
  LoggerService,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common"
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger"
import { Request } from "express"
import { v4 as uuidv4 } from "uuid"
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import { Role, User } from "@/generated/prisma/client"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "../_types/Responses"
import { AuthenticatedGuard } from "../auth/auth-guards/authenticated.guard"
import { Roles } from "../auth/roles.decorator"
import { RolesGuard } from "../auth/roles.guard"
import { CreateUserDto } from "./dto/create-user.dto"
import { GetUsersDto } from "./dto/get-users.dto"
import { FindUserParams } from "./dto/params/find-user.params"
import { GetUserParams } from "./dto/params/get-user.params"
import { UpdateUserDto } from "./dto/update-user.dto"
import { UserEntity } from "./entities/user.entity"
import { UsersService } from "./users.service"

@ApiCookieAuth()
@ApiTags("Users")
@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    @Inject(Logger)
    private readonly loggerService: LoggerService,
  ) {}

  /**
   * Retrieves multiple users based on the provided query parameters.
   *
   * This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param query - The query parameters for filtering, skipping, taking, ordering, and cursor positioning.
   * @returns A Promise that resolves to an array of UserEntity objects representing the retrieved users.
   * @throws InternalServerErrorException if an error occurs during the retrieval process.
   */
  @ApiOperation({
    summary: "Retrieves multiple users based on the provided query parameters.",
    description:
      "This endpoint allows to query users with various filters. It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters. It is protected and requires authentication and `ADMIN` role.",
  })
  @ApiPaginatedResponse(UserEntity)
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getUsers(
    @Query() query: GetUsersDto,
  ): Promise<PaginatedResponseDto<UserEntity>> {
    try {
      const { skip, take } = query
      return await paginate<User, UserEntity>(
        {
          skip,
          take,
          findMany: () => this.usersService.findMany(query),
          count: () => this.usersService.count({}),
        },
        (user) => new UserEntity(user),
      )
    } catch {
      this.loggerService.error(
        "An error occurred when attempting to retrieve multiple users.",
        UsersController.name,
      )
      throw new InternalServerErrorException(
        "An error occurred in retrieving users.",
      )
    }
  }

  /**
   * Creates a new user with the provided user data.
   *
   * @param createUserDto {CreateUserDto} The data for creating the new user, including username, password, name, and role.
   * @returns {Promise<UserEntity>} A Promise that resolves to the newly created user entity.
   * @throws {any} Throws an error if there is a unique constraint violation for the username
   * or if an unknown error occurs during user creation.
   */
  @ApiOperation({
    summary: "Creates a new user with the provided user data.",
    description:
      "This endpoint allows for creating a new user with the specified username, password, name and role. It is protected and requires authentication and `ADMIN` role.",
  })
  @ApiCreatedResponse({
    type: UserEntity,
    description: "The user was successfully created with the provided data.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createUser(@Body() createUserDto: CreateUserDto): Promise<UserEntity> {
    return new UserEntity(await this.usersService.createUser(createUserDto))
  }

  /**
   * Retrieves a user by their unique ID.
   'This endpoint allows for creating a new user with the specified username, password, name and role
   *
   * @param params {GetUserParams} The parameters containing the user ID.
   * @returns {Promise<UserEntity>} A Promise that resolves to the UserEntity object representing the user.
   * @throws {NotFoundException} Throws a NotFoundException if no user is found with the specified ID.
   */
  @ApiOperation({
    summary: "Retrieves a user by their unique ID.",
    description:
      "This endpoint allows for retrieving an existing user's information such as username, name and role. It requires the the ID of the user. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiParam({
    name: "userID",
    required: true,
    type: String,
    description: "The unique identifier of the user to update.",
    example: uuidv4(),
  })
  @ApiOkResponse({
    type: UserEntity,
    description: "The user entity that matches the specified user ID.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":userID")
  async getUserByID(@Param() params: GetUserParams): Promise<UserEntity> {
    const { userID } = params

    const user = await this.usersService.findOne({ id: userID })
    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified ID '${userID}'.`,
      )
    }
    return new UserEntity(user)
  }

  /**
   * Updates a user based on the provided data and unique identifier.
   *
   * @param params {GetUserParams} The parameters containing the user ID.
   * @param updateUserDto {UpdateUserDto} The data for updating the user, including username, name, and role.
   * @returns {Promise<UserEntity>} A Promise that resolves to the updated UserEntity object representing the user.
   * @throws {NotFoundException} Throws a NotFoundException if no user is found with the specified ID.
   */
  @ApiOperation({
    summary: "Update a user based on the provided data and unique identifier.",
    description:
      "This endpoint allows for updating an existing user's information such as username, name and role. It requires the the ID of the user. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiParam({
    name: "userID",
    required: true,
    type: String,
    description: "The unique identifier of the user to update.",
    example: uuidv4(),
  })
  @ApiOkResponse({
    type: UserEntity,
    description:
      "The updated `UserEntity` object representing the user with the updated data.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code and the message of the Not Found (404) response " +
      "that is returned when no user was found with an ID matching the ID provided in the path parameters.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":userID")
  async updateUser(
    @Param() params: GetUserParams,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserEntity> {
    const { userID } = params
    const { username, name, role } = updateUserDto
    const user = await this.usersService.updateUser({
      data: {
        username: username,
        name: name,
        role: role,
      },
      where: {
        id: userID,
      },
    })

    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified ID '${userID}'.`,
      )
    }

    return new UserEntity(user)
  }

  /**
   * Deletes a user based on the provided user ID.
   *
   * @param params {GetUserParams} The parameters containing the user ID.
   * @param request {Request} The request object containing user information.
   * @returns {Promise<UserEntity>} A Promise that resolves to the deleted UserEntity object.
   * @throws {ConflictException} Throws a ConflictException if trying to delete the user currently being used.
   * @throws {NotFoundException} Throws a NotFoundException if no user is found with the specified ID.
   */
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":userID")
  @ApiOperation({
    summary: "Deletes a user based on the provided user ID.",
    description:
      "This endpoint allows for deleting a user by their unique ID. It is restricted to users with `ADMIN` role and requires authentication.",
  })
  @ApiParam({
    name: "userID",
    required: true,
    allowEmptyValue: false,
    type: String,
    description: "The unique identifier of the user to delete.",
    example: uuidv4(),
  })
  @ApiOkResponse({
    type: UserEntity,
    description:
      "The deleted `UserEntity` object that represents the users that was deleted.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error, and message of the Forbidden (403) response that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code and the message of the Not Found (404) response that is returned when no user was found with the specified ID.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Error (500) response that is returned when an internal error occurred.",
  })
  async deleteUser(
    @Param() params: GetUserParams,
    @Req() request: Request,
  ): Promise<UserEntity> {
    if ((request.user as User).id === params.userID) {
      throw new ConflictException(
        "Cannot delete user that is currently being used.",
      )
    }
    const { userID } = params
    const user = await this.usersService.deleteUser({ id: userID })

    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified ID '${userID}'.`,
      )
    }
    return new UserEntity(user)
  }

  /**
   * Retrieve a user based on the provided username.
   *
   * This method requires the user to have the role of ADMIN.
   *
   * @param params - The query parameters containing the username to search for.
   * @returns A UserEntity object representing the found user, or null if no user matches the provided filter.
   * @throws NotFoundException if no user is found that matches the provided filter.
   */
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get("/find/by")
  @ApiOperation({
    summary: "Retrieve a user based on the provided username.",
    description:
      "This endpoint allows for fetching an existing user's information by their registered username. It requires the username of the user as a query parameter. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiQuery({
    name: "username",
    required: true,
    type: String,
    example: "jane_doe",
    description: "The unique username of the user to be searched for.",
  })
  @ApiOkResponse({
    type: UserEntity,
    description: "The user entity that matches the specified username.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "that is returned when no user is found matching the username that was provided or no user was found with a username containing a substring of the provided username.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response " +
      "that is returned when a user is not authorized to access this endpoint.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  async getUserByUsername(
    @Query() params: FindUserParams,
  ): Promise<UserEntity | null> {
    const { username } = params

    const user = await this.usersService.findOne({ username: username })
    if (!user) {
      throw new NotFoundException(
        "No user was found the matches the provided filter.",
      )
    } else {
      return new UserEntity(user)
    }
  }
}
