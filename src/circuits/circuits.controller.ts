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
import { ApiPaginatedResponse } from "@/common/decorators/api-paginated-response.decorator"
import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"
import { paginate } from "@/common/utils/paginate"
import { Circuit, Competition, Prisma, Role } from "@/generated/prisma/client"
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "../_types/Responses"
import { AuthenticatedGuard } from "../auth/auth-guards/authenticated.guard"
import { Roles } from "../auth/roles.decorator"
import { RolesGuard } from "../auth/roles.guard"
import { CompetitionsService } from "../competitions/competitions.service"
import { CircuitsService } from "./circuits.service"
import { CreateCircuitBodyDto } from "./dto/create-circuit.body.dto"
import { GetCircuitQueryDto } from "./dto/get-circuit.query.dto"
import { GetCircuitsQueryDto } from "./dto/get-circuits.query.dto"
import { GetCircuitParams } from "./dto/params/get-circuit.params"
import { UpdateCircuitDto } from "./dto/update-circuit.dto"
import { CircuitEntity } from "./entities/circuit.entity"

@ApiCookieAuth()
@ApiTags("Circuits")
@Controller("circuits")
/**
 * Controller for managing circuits.
 *
 * @description
 * This controller is responsible for handling HTTP requests related to circuits.
 *
 */
export class CircuitsController {
  /**
   * Constructs a new instance of the CircuitsController class.
   *
   * @param circuitsService - The CircuitsService instance used for handling circuit-related operations.
   * @param competitionsService - The CompetitionsService instance used for handling competition-related operations.
   */
  constructor(
    private readonly circuitsService: CircuitsService,
    private readonly competitionsService: CompetitionsService,
  ) {}

  /**
   * Retrieves circuits based on the provided query parameters.
   *
   * @description
   * This endpoint allows to query circuits with various filters such as `laps`, and `grandPrix`.
   * It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters.
   * It is protected and requires authentication.
   *
   * @param {GetCircuitsQueryDto} query - The query parameters for filtering circuits.
   * @param {boolean} [query.includeCompetition] - A `boolean` that specifies whether the competition are to be included in the response or not.
   * @param {number} [query.skip] - The number of circuits to skip.
   * @param {number} [query.take] - The number of circuits to take.
   * @param {string} [query.name] - Filters the circuit to have the specified name or a word containing it. It supports unicode letters and hyphens.
   * @param {number} [query.firstGrandPrix] - Filters circuits that hosted their first Grand Prix in the specified year.
   * @param {number} [query.firstGrandPrixBefore] - Filters circuits that hosted their first Grand Prix before the specified year.
   * @param {number} [query.firstGrandPrixAfter] - Filters circuits that hosted their first Grand Prix after the specified year.
   * @param {number} [query.laps] - Filters circuits that host races which have exactly the specified number of laps.
   * @param {number} [query.lapsLessThan] - Filters circuits with races that have more than the specified number of laps.
   * @param {number} [query.lapsMoreThan] - Filters circuits with races that have fewer than the specified number of laps.
   * @param {string}[query.sortBy] - The field to sort the circuits by.
   * @param {string} [query.sortOrder] - The order to sort the circuits in.
   *
   * @returns {Promise<CircuitEntity[]>} A promise that resolves to an array of all `Circuit` entries or an array of `Circuit` entries based on the provided filters.
   *
   * @throws {ForbiddenResponse} A JSON object containing the status code,
   * error and the message of the Forbidden (403) response that is returned when a user is not authorized to access this endpoint.
   * @throws {InternalServerErrorResponse} A JSON object containing the status code,
   * error and the message of the Internal Error (500) response that is returned when an internal error occurred.
   */

  @ApiOperation({
    summary: "Retrieves circuits based on the provided query parameters.",
    description:
      "This endpoint allows to query circuits with various filters such as `laps`, and `grandPrix`. It supports pagination through `skip` and `take` parameters, and sorting via `sortBy` and `sortOrder` parameters. It is protected and requires authentication.",
  })
  @ApiPaginatedResponse(CircuitEntity)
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
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getCircuits(
    @Query() query: GetCircuitsQueryDto,
  ): Promise<PaginatedResponseDto<CircuitEntity>> {
    try {
      const {
        includeCompetition,
        skip,
        take,
        name,
        firstGrandPrix,
        firstGrandPrixBefore,
        firstGrandPrixAfter,
        laps,
        lapsLessThan,
        lapsMoreThan,
        sortBy,
        sortOrder,
      } = query

      const firstGP =
        firstGrandPrixBefore || firstGrandPrixAfter
          ? {
              ...(firstGrandPrixBefore && { lt: firstGrandPrixBefore }),
              ...(firstGrandPrixAfter && { gt: firstGrandPrixAfter }),
            }
          : firstGrandPrix

      const numberOfLaps =
        lapsLessThan || lapsMoreThan
          ? {
              ...(lapsLessThan && { lt: lapsLessThan }),
              ...(lapsMoreThan && { gt: lapsMoreThan }),
            }
          : laps

      const filters = {
        ...(name && { name: { contains: name } }),
        ...(firstGP && { firstGrandPrix: firstGP }),
        ...(numberOfLaps && { laps: numberOfLaps }),
      }
      const order = sortBy
        ? {
            ...(sortBy && {
              [sortBy]: sortOrder,
            }),
          }
        : undefined

      return await paginate<Circuit, CircuitEntity>(
        {
          skip,
          take,
          findMany: () =>
            this.circuitsService.findMany({
              skip,
              take,
              where: filters,
              include: {
                competition: includeCompetition,
              },
              orderBy: order,
            }),
          count: () => this.circuitsService.count({ where: filters }),
        },
        (circuit) => new CircuitEntity(circuit),
      )
    } catch {
      throw new InternalServerErrorException(
        `An error occurred in retrieving Circuits.`,
      )
    }
  }

  /**
   * Retrieves a circuit by its unique identifier.
   *
   * This endpoint fetches a circuit by its unique identifier. It supports the ability to include additional details about the related competition details. This endpoint is protected and requires authentication.
   *
   * @param {GetCircuitParams} params - The parameters for the request.
   * @param {number} params.circuitID - The unique identifier of the circuit to be retrieved.
   * @param  {GetCircuitQueryDto} query - The query parameters for the request.
   * @param {boolean} [query.includeCompetition] - A `boolean` flag that specifies whether the competition are to be included in the response or not.
   *
   * @returns {Promise<CircuitEntity>} - A promise that resolves to the circuit that matches the specified ID.
   *
   * @throws {InternalServerErrorException} - If an error occurs while retrieving the circuit.
   * @throws {NotFoundException} - If no circuit matching the specified ID exists.
   */

  @ApiOperation({
    summary: "Retrieves a circuit by its unique identifier.",
    description:
      "This endpoint fetches a circuit by its unique identifier. It supports the ability to include additional details about the related competition details. This endpoint is protected and requires authentication.",
  })
  @ApiParam({
    name: "circuitID",
    required: true,
    type: Number,
    allowEmptyValue: false,
    description: "The unique identifier of the circuit to be retrieved.",
  })
  @ApiOkResponse({
    type: CircuitEntity,
    description: "The circuit that matches the specified ID.",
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
      "in case no circuit matching the specified ID exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(":circuitID")
  async getCircuitByID(
    @Param() params: GetCircuitParams,
    @Query() query: GetCircuitQueryDto,
  ): Promise<CircuitEntity> {
    const { circuitID } = params
    const { includeCompetition } = query
    let circuit: Circuit | null
    try {
      circuit = await this.circuitsService.findOne({
        where: {
          id: circuitID,
        },
        include: {
          competition: includeCompetition,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred in retrieving a circuit that matches the specified ID ${circuitID}.`,
      )
    }
    if (!circuit) {
      throw new NotFoundException(
        `No circuit was found with the specified ID ${circuitID}.`,
      )
    }
    return new CircuitEntity(circuit)
  }

  /**
   * Creates a new circuit.
   *
   * @description
   * This endpoint allows for the creation of a new circuit with the provided data.
   * This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param {CreateCircuitBodyDto} createCircuitDto The data for creating the circuit.

   * @returns {Promise<CircuitEntity>} A Promise that resolves to the created circuit with the provided data.
   *
   * @throws {NotFoundException} No competition was found with the specified competition ID.
   * @throws {InternalServerErrorException} An error occurred in retrieving a competition with the specified ID.
   * @throws {InternalServerErrorException} An error occurred during creating the circuit.
   */

  @ApiOperation({
    summary: "Creates a new circuit.",
    description:
      "This endpoint allows for the creation of a new circuit with the provided data. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiCreatedResponse({
    type: CircuitEntity,
    description: "The created circuit with the provided data.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated or does not have the required role.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no competition matching the specified competition ID that the circuit to be related tp exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async create(
    @Body() createCircuitDto: CreateCircuitBodyDto,
  ): Promise<CircuitEntity> {
    const { competitionID, lapRecord, ...rest } = createCircuitDto

    let competition: Competition | null

    try {
      competition = await this.competitionsService.findOne({
        where: {
          id: competitionID,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred in retrieving a competition with the specified ID ${competitionID}.`,
      )
    }

    if (!competition) {
      throw new NotFoundException(
        `No competition was found with the specified competition ID '${competitionID}'.`,
      )
    }
    try {
      return new CircuitEntity(
        await this.circuitsService.create({
          competition: {
            connect: {
              id: competition.id,
            },
          },
          lapRecord: <Prisma.JsonObject>(<unknown>lapRecord),
          ...rest,
        }),
      )
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during creating the circuit.`,
      )
    }
  }

  /**
   * Updates a circuit with the provided data.
   *
   * @description
   * This endpoint allows for the update of an existing circuit with the provided data.
   * The operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param {GetCircuitParams} params - The parameters for the circuit to be updated.
   * @param {number} params.circuitID - The unique identifier of the circuit to be updated.
   *
   * @param {UpdateCircuitDto} updateCircuitDto - The data to update the circuit with, including the lap record and other properties.
   *
   * @returns {Promise<CircuitEntity>} A promise that resolves to the updated circuit entity.
   *
   * @throws {NotFoundException} If no circuit is found with the specified ID.
   * @throws {InternalServerErrorException} If an error occurs during the update process.
   */

  @ApiOperation({
    summary: "Updates an existing circuit by its unique identifier.",
    description:
      "This endpoint allows for the update of an existing circuit with the provided data. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiParam({
    name: "circuitID",
    type: Number,
    required: true,
    allowEmptyValue: false,
    style: "simple",
    description: "The unique identifier of an existing circuit.",
  })
  @ApiOkResponse({
    type: CircuitEntity,
    description: "The updated circuit with the specified data.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error and the message of the Forbidden (403) response in case the user is not authenticated or does not have the required role.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no circuit matching the provided circuit ID was found.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error and the message of the Internal Error (500) response " +
      "that is returned when an internal error occurred.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(":circuitID")
  async updateCircuit(
    @Param() params: GetCircuitParams,
    @Body() updateCircuitDto: UpdateCircuitDto,
  ): Promise<CircuitEntity> {
    const { circuitID } = params

    const { lapRecord, ...rest } = updateCircuitDto

    let circuit: Circuit | null
    try {
      circuit = await this.circuitsService.update({
        data: {
          lapRecord: <Prisma.JsonObject>(<unknown>lapRecord),
          ...rest,
        },
        where: { id: circuitID },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during the update process for the circuit. ` +
          `Failed to update the circuit with the ID ${circuitID}.`,
      )
    }

    if (!circuit)
      throw new NotFoundException(
        `No circuit was with the specified ID ${circuitID}.`,
      )

    return new CircuitEntity(circuit)
  }

  /**
   * Deletes a circuit.
   *
   * This endpoint allows for the deletion of a circuit with the specified ID.
   * This operation is restricted to users with `ADMIN` roles and requires authentication.
   *
   * @param {GetCircuitParams} params - The parameters for the request.
   * @param {number} params.circuitID - The unique identifier of the circuit to be deleted.

   * @returns {Promise<CircuitEntity>} - A promise that resolves to the deleted circuit.

   * @throws {NotFoundException} - If no circuit was found with the specified ID.
   * @throws {InternalServerErrorException} - If an error occurred during the deletion process.
   */
  @ApiOperation({
    summary: "Deletes a circuit by its unique identifier.",
    description:
      "Deletes a circuit with the specified unique identifier. This operation is restricted to users with `ADMIN` roles and requires authentication.",
  })
  @ApiParam({
    name: "circuitID",
    required: true,
    type: Number,
    description: "The unique identifier of the circuit to be deleted.",
  })
  @ApiOkResponse({
    type: CircuitEntity,
    description: "The circuit that has been deleted.",
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Forbidden (403) response in case the user is not authenticated or does not have the required role.",
  })
  @ApiNotFoundResponse({
    type: NotFoundResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Not Found (404) response in case no circuit matching the provided circuit ID was found.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorException,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response that is returned when an unexpected condition was encountered.",
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(":circuitID")
  async deleteCircuit(
    @Param() params: GetCircuitParams,
  ): Promise<CircuitEntity> {
    const { circuitID } = params
    let circuit: Circuit | null
    try {
      circuit = await this.circuitsService.remove({
        where: {
          id: circuitID,
        },
      })
    } catch {
      throw new InternalServerErrorException(
        `An error occurred during the deletion process for the circuit. ` +
          `Failed to delete the circuit with the ID ${circuitID}.`,
      )
    }
    if (!circuit)
      throw new NotFoundException(
        `No circuit was with the specified ID ${circuitID}.`,
      )

    return new CircuitEntity(circuit)
  }
}
