import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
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
  ApiTags,
} from "@nestjs/swagger"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "@/_types/Responses"
import { AuthenticatedGuard } from "@/auth/auth-guards/authenticated.guard"
import { Roles } from "@/auth/roles.decorator"
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import { CompetitionsService } from "@/competitions/competitions.service"
import { GetCompetitionsDto } from "@/competitions/dto/get-competitions.query.dto"
import { Competition, Role } from "@/generated/prisma/client"
import { RolesGuard } from "../auth/roles.guard"
import { CreateCompetitionDto as CreateCompetitionBodyDto } from "./dto/create-competition.dto"
import { GetCompetitionQueryDto } from "./dto/get-competition.query.dto"
import { GetCompetitionParams } from "./dto/params/get-competiton.params"
import { UpdateCompetitionDto } from "./dto/update-competition.dto"
import { CompetitionEntity } from "./entities/competition.entity"

@ApiCookieAuth()
@ApiTags("Competitions")
@Controller("competitions")
/**
 * Controller for managing competitions.
 *
 * @description
 * This controller is responsible for handling HTTP requests related to competitions.
 */
export class CompetitionsController {
  /**
   * Constructs a new instance of the CompetitionsController class.
   *
   * @param competitionsService - The CompetitionsService instance used for handling competitions-related operations.
   */
  constructor(private readonly competitionsService: CompetitionsService) {}

  /**
   * Creates a new competition.
   *
   * @description
   * This endpoint allows for the creation of a new competition with the provided data using HTTP `POST`.
   * This operations is restricted to users with `ADMIN` roles and requires authentication

   * @param {CreateCompetitionBodyDto} createCompetitionDto The data to create the competition.

   * @returns {Promise<CompetitionEntity>} A promise that resolves to the created competition with the provided data.

   * @throws {InternalServerErrorException} An error occurred during creating the competition
   */

  @ApiOperation({
    summary: "Create a new competition",
    description:
      "This endpoint allows for the creation of a new competition with the provided data using HTTP `POST`.",
  })
  @ApiCreatedResponse({
    type: CompetitionEntity,
    description:
      "The created competition that was created successfully with the provided data.",
  })
  @ApiForbiddenResponse({
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated or does not have the required role.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createCompetition(
    @Body() createCompetitionDto: CreateCompetitionBodyDto,
  ): Promise<CompetitionEntity> {
    try {
      return new CompetitionEntity(
        await this.competitionsService.create(createCompetitionDto),
      )
    } catch {
      throw new InternalServerErrorException(
        "An error occurred during creating the competition",
      )
    }
  }

  /**
   * Retrieves competitions based on the provided query parameters.
   *
   * @description
   * This endpoint allows to query competitions with various filters such as `city` and `contry`.
   * It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters.
   * It is protected and requires authentication.

   * @param {GetCompetitionsDto} query The query parameters for filtering and pagination for competitions.
   * @param {number} [query.skip] - The number of competitions to skip.
   * @param {number} [query.take] - The number of competitions to take.
   * @param {string} [query.city] - Filters competitions with cities matching the specified city name or a word containing it. It supports unicode letters and hyphens.
   * @param {string} [query.country] - Filters competitions with countries matching the specified country name or a word containing it. It supports unicode letters and hyphens.
   * @param {string}[query.sortBy] - The field to sort the competitions by.
   * @param {string} [query.sortOrder] - The order to sort the competitions in.
   * @param {boolean} [query.includeRaces] - A `boolean` flag that indicates whether detailed races data related to a competition should be included in each competition entity being returned should be included or not.
   * @param {boolean} [query.includeCircuit] - A `boolean` flag that indicates whether detailed circuit in which the comeptition is held should be includde in each competition entity being returned should be included or not.

   * @returns {Promise<CompetitionEntity[]>} A promise that resolves to an array of all `Competition` entries or an array of `Competition` entries based on the provided filters.
   */
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  @ApiOperation({
    summary: "Retrieves competitions based on the provided query parameters.",
    description:
      "This endpoint allows to query competitions with various filters such as `country` and `city`. It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters. It is protected and requires authentication.",
  })
  @ApiPaginatedResponse(CompetitionEntity)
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
  async getCompetitions(
    @Query() query: GetCompetitionsDto,
  ): Promise<PaginatedResponseDto<CompetitionEntity>> {
    try {
      const {
        skip,
        take,
        city,
        country,
        sortBy,
        sortOrder,
        includeCircuit,
        includeRaces,
      } = query

      const filters = {
        ...(city && { city: { contains: city, not: null } }),
        ...(country && { country: { contains: country, not: null } }),
      }
      const order = sortBy
        ? {
            ...(sortBy && {
              [sortBy]: sortOrder,
            }),
          }
        : undefined

      return await paginate<Competition, CompetitionEntity>(
        {
          skip,
          take,
          findMany: () =>
            this.competitionsService.findMany({
              skip,
              take,
              where: filters,
              include: {
                races: includeRaces,
                circuit: includeCircuit,
              },
              orderBy: order,
            }),
          count: () => this.competitionsService.count({ where: filters }),
        },
        (competition) => new CompetitionEntity(competition),
      )
    } catch {
      throw new InternalServerErrorException(
        "An error occurred while retrieving the competitions",
      )
    }
  }

  /**
   * Retrieves a single competition by its unique ID.
   * @param { GetCompetitionParams} params The route parameters containing the competition ID.
   * @param {number} params.competitionID - The unique identifier of the competition to be retrieved.
   * @param  {GetCompetitionQueryDto} query - The query parameters for the request.
   * @param {boolean} [query.includeCircuit] - A `boolean` that specifies whether related circuit is to be included in the returned competition entity or not.
   * @param {boolean} [query.includeRaces] - A `boolean` that specifies whether related races are to be included in the returned competition entity or not.

   * @returns {Promise<CompetitionEntity>} A promise that resolves to the competition entity that matches the specified ID.

   * @throws {InternalServerErrorException} - If an error occurs while retrieving the competition.
   * @throws {NotFoundException} If no competition is found with the specified ID.
   */

  @ApiOperation({
    summary: "Retrieves a competition by its unique identifier.",
    description:
      "This endpoint fetches a competition by its unique identifier. It supports the ability to include additional details about the related races details and related circuit details. This endpoint is protected and requires authentication.",
  })
  @ApiParam({
    name: "competitionID",
    required: true,
    allowEmptyValue: false,
    style: "simple",
    type: Number,
    description: "The unique identifier of the competition to be retrieved.",
  })
  @ApiOkResponse({
    type: CompetitionEntity,
    description: "The competition that matches the specified ID.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no competition matching the specified ID exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":competitionID")
  async getCompetitionByID(
    @Param() params: GetCompetitionParams,
    @Query() query: GetCompetitionQueryDto,
  ): Promise<CompetitionEntity> {
    let competition: Competition | null
    try {
      competition = await this.competitionsService.findOne({
        where: {
          id: params.competitionID,
        },
        include: {
          races: query.includeRaces,
          circuit: query.includeCircuit,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred in retrieving a competition that matches the specified ID ${params.competitionID}`,
      )
    }
    if (!competition) {
      throw new NotFoundException(
        `No competition was found with the specified ID '${params.competitionID}'`,
      )
    }
    return new CompetitionEntity(competition)
  }

  /**
   * Updates an existing competition with the provided data.
   * @description
   * This endpoint allows for the update of an existing competition with the provided data.
   * This operation is restricted for users with `ADMIN` roles and requires authentication.
   *
   * @param {GetCompetitionParams} params - The parameters for the competition to be updated.
   * @param {number} params.competitionID - The unique identifier for the competition to be updated.
   *
   * @param updateCompetitionDto The data to update the competition with.

   * @returns {Promise<CompetitionEntity>} A promise that resolves to the updated competition entity.

   * @throws {NotFoundException} If no competition is found with the specified ID.
   * @throws {InternalServerErrorException} If an error occurs during the update process.
   */

  @ApiOperation({
    summary: "Updates an existing competition by its unique identifier.",
    description:
      "This endpoint allows for the update of an existing competition with the provided data. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiParam({
    name: "competitionID",
    type: Number,
    required: true,
    allowEmptyValue: false,
    style: "simple",
    description: "The unique identifier an existing competition to be updated.",
  })
  @ApiOkResponse({
    type: CompetitionEntity,
    description:
      "The competition has been successfully updated with the specified data.",
  })
  @ApiNotFoundResponse({
    description: "The competition with the specified ID was not found.",
  })
  @ApiForbiddenResponse({
    description:
      "Forbidden. The user is not authorized to perform this action.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":competitionID")
  async updateCompetition(
    @Param() params: GetCompetitionParams,
    @Body() updateCompetitionDto: UpdateCompetitionDto,
  ): Promise<CompetitionEntity> {
    const { competitionID } = params
    const competition = await this.competitionsService.update({
      data: updateCompetitionDto,
      where: {
        id: competitionID,
      },
    })

    if (!competition)
      throw new NotFoundException(
        `No competition was found with the specified ID '${competitionID}'`,
      )

    return new CompetitionEntity(competition)
  }

  /**
   * Deletes a competition.
   *
   * This endpoint allows for the deletion of a competition with the specified ID.
   * This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param {GetCompetitionParams} params - The parameters for the request.
   * @param {number} params.competitionID - The unique identifier of the competition to be deleted.

   * @returns {Promise<competitionEntity>} - A promise that resolves to the deleted competition.

   * @throws {NotFoundException} - If no competition was found with the specified ID.
   * @throws {InternalServerErrorException} - If an error occurred during the deletion process.
   */
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":competitionID")
  @ApiOperation({
    summary: "Delete a competition",
    description:
      "Deletes a competition with the specified unique identifier. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiParam({
    name: "competitionID",
    type: Number,
    allowEmptyValue: false,
    style: "simple",
    required: true,
    description: "The unique identifier of the competition to delete.",
  })
  @ApiOkResponse({
    type: CompetitionEntity,
    description:
      "The competition that matches the specified unique identifer has been successfully deleted.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Forbidden (403) response in case the user is not authenticated or does not have the required role.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Not Found (404) response in case no competition matching the provided competition ID was found.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorException,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered.",
  })
  async deleteCompetition(
    @Param() params: GetCompetitionParams,
  ): Promise<CompetitionEntity> {
    const { competitionID } = params
    let competition: Competition | null
    try {
      competition = await this.competitionsService.remove({
        id: competitionID,
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during the deletion process for the competition. ` +
          `Failed to delete the competition with the ID ${competitionID}.`,
      )
    }

    if (!competition)
      throw new NotFoundException(
        `No competition was found with the specified ID '${competitionID}'`,
      )
    return new CompetitionEntity(competition)
  }
}
