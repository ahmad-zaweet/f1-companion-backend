import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common"
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger"
import {
  BadRequestResponse,
  ForbiddenResponse,
  InternalServerErrorResponse,
  NotFoundResponse,
} from "@/_types/Responses"
import { AnalyticsService } from "@/analytics/analytics.service"
import { DriverAnalyticsParams } from "@/analytics/dto/params/driver-analytics.params"
import { SeasonAnalyticsParams } from "@/analytics/dto/params/season-analytics.params"
import { CompareDriversQueryDto } from "@/analytics/dto/query/compare-drivers.query.dto"
import {
  DriverCareerSummaryEntity,
  DriverHeadToHeadEntity,
  SeasonSummaryEntity,
} from "@/analytics/entities/analytics.entities"
import { AuthenticatedGuard } from "@/auth/auth-guards/authenticated.guard"

@ApiCookieAuth()
@ApiTags("Analytics")
@UseGuards(AuthenticatedGuard)
@Controller("analytics")
/**
 * Controller for handling analytics-related requests.
 *
 * @description
 * This controller provides endpoints for retrieving driver career summaries, season summaries,
 * and performing head-to-head comparisons between drivers.
 */
export class AnalyticsController {
  /**
   * Constructs a new instance of the AnalyticsController class.
   *
   * @param analyticsService - The AnalyticsService instance used for handling analytics-related operations.
   */
  constructor(private readonly analyticsService: AnalyticsService) {}

  /**
   * Retrieves aggregated career statistics for a driver.
   *
   * @description
   * This endpoint fetches a comprehensive summary of a driver's career, including total wins,
   * podiums, points, and championship positions. It requires a valid driver ID and authentication.
   *
   * @param {DriverAnalyticsParams} params The parameters containing the unique identifier of the driver.
   *
   * @returns {Promise<DriverCareerSummaryEntity>} A promise that resolves to the career summary of the specified driver.
   *
   * @throws {NotFoundException} If no driver is found with the specified ID.
   * @throws {InternalServerErrorResponse} If an unexpected error occurs during data retrieval.
   */
  @ApiOperation({
    summary: "Get driver career summary statistics.",
    description:
      "Retrieves aggregated career statistics for a driver identified by their unique ID, including wins, podiums, points, championship positions, and fastest lap count. This endpoint is protected and requires authentication.",
  })
  @ApiParam({
    name: "driverID",
    required: true,
    type: Number,
    allowEmptyValue: false,
    description: "The unique identifier of the driver.",
  })
  @ApiOkResponse({
    type: DriverCareerSummaryEntity,
    description: "Aggregated career statistics for the specified driver.",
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
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no driver matching the specified ID exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response " +
      "that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @Get("drivers/:driverID/career-summary")
  async getDriverCareerSummary(
    @Param() params: DriverAnalyticsParams,
  ): Promise<DriverCareerSummaryEntity> {
    return await this.analyticsService.getDriverCareerSummary(params.driverID)
  }

  /**
   * Retrieves high-level summary statistics for a specific F1 season.
   *
   * @description
   * This endpoint provides a summary of an F1 season, including the drivers' and constructors' champions,
   * the driver with the most wins, and the closest championship battle. It requires a valid season year and authentication.
   *
   * @param {SeasonAnalyticsParams} params The parameters containing the F1 season year.
   *
   * @returns {Promise<SeasonSummaryEntity>} A promise that resolves to the summary statistics for the specified season.
   *
   * @throws {NotFoundException} If no data exists for the specified season.
   * @throws {InternalServerErrorResponse} If an unexpected error occurs during data retrieval.
   */
  @ApiOperation({
    summary: "Get season summary statistics.",
    description:
      "Retrieves a high-level summary of an F1 season, including the drivers' champion, constructors' champion, the driver with the most wins, the closest championship battle, and the total fastest laps recorded. This endpoint is protected and requires authentication.",
  })
  @ApiParam({
    name: "season",
    required: true,
    type: Number,
    allowEmptyValue: false,
    description: "The F1 season year to retrieve the summary for.",
  })
  @ApiOkResponse({
    type: SeasonSummaryEntity,
    description: "High-level summary statistics for the specified F1 season.",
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
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no data exists for the specified season.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response " +
      "that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @Get("seasons/:season/summary")
  async getSeasonSummary(@Param() params: SeasonAnalyticsParams) {
    return await this.analyticsService.getSeasonSummary(params.season)
  }

  /**
   * Performs a head-to-head comparison between two drivers.
   *
   * @description
   * This endpoint compares two drivers based on their career statistics and per-season performance
   * in shared seasons. It identifies advantages for each driver and provides a detailed breakdown.
   * It requires two unique driver IDs and authentication.
   *
   * @param {CompareDriversQueryDto} query The query parameters containing the IDs of the two drivers to compare.
   *
   * @returns {Promise<DriverHeadToHeadEntity>} A promise that resolves to the head-to-head comparison data.
   *
   * @throws {BadRequestException} If the two driver IDs provided are identical.
   * @throws {NotFoundException} If either driver is not found.
   * @throws {InternalServerErrorResponse} If an unexpected error occurs during data retrieval.
   */
  @ApiOperation({
    summary: "Compare two drivers head-to-head.",
    description:
      "Performs a head-to-head comparison of two drivers identified by their unique IDs, returning career statistics for each, a per-category advantages breakdown, and a season-by-season comparison across all shared seasons. This endpoint is protected and requires authentication.",
  })
  @ApiQuery({
    name: "driverA",
    required: true,
    type: Number,
    allowEmptyValue: false,
    description: "The unique identifier of the first driver.",
  })
  @ApiQuery({
    name: "driverB",
    required: true,
    type: Number,
    allowEmptyValue: false,
    description: "The unique identifier of the second driver.",
  })
  @ApiOkResponse({
    type: DriverHeadToHeadEntity,
    description:
      "Head-to-head comparison including career stats, advantages, and season-by-season breakdown.",
  })
  @ApiBadRequestResponse({
    type: BadRequestResponse,
    description:
      "A JSON object containing the status code, error and the message of the Bad Request (400) response " +
      "that is returned when driverA and driverB refer to the same driver.",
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
      "A JSON object containing the status code, error and the message of the Not Found (404) response " +
      "in case no driver matching driverA or driverB exists.",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      "A JSON object containing the status code, error, and the message of the Internal Server Error (500) response " +
      "that is returned when an unexpected condition was encountered and no more specific message is suitable.",
  })
  @Get("compare/drivers")
  async compareDrivers(@Query() query: CompareDriversQueryDto) {
    return await this.analyticsService.compareDrivers(
      query.driverA,
      query.driverB,
    )
  }
}
