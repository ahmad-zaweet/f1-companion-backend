import { Module } from "@nestjs/common"
import { AnalyticsController } from "./analytics.controller"
import { AnalyticsService } from "./analytics.service"

/**
 * Module responsible for managing analytics-related components.
 *
 * @description
 * This module bundles the AnalyticsController and AnalyticsService, providing
 * specialized data insights and comparison tools for the application.
 */
@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
