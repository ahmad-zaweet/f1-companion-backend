import { randomUUID } from "node:crypto"
import { STATUS_CODES } from "node:http"
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common"
import { Request, Response } from "express"

export interface ExceptionResponse {
  statusCode: number
  error: string
  message: string
  timestamp: string
  path: string
  correlationId: string
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null

    let message: string
    if (typeof exceptionResponse === "string") {
      message = exceptionResponse
    } else if (
      exceptionResponse &&
      typeof exceptionResponse === "object" &&
      "message" in exceptionResponse
    ) {
      const msg = (exceptionResponse as Record<string, unknown>).message
      message = Array.isArray(msg) ? msg.join(", ") : String(msg)
    } else {
      message = STATUS_CODES[status] || "Internal Server Error"
    }

    const correlationId =
      (request as Request & { correlationId?: string }).correlationId ||
      randomUUID()

    const errorResponse: ExceptionResponse = {
      statusCode: status,
      error: STATUS_CODES[status] || "Internal Server Error",
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId,
    }

    this.logger.error(
      `[${correlationId}] ${status} ${request.method} ${request.url} — ${message}`,
    )

    response.status(status).json(errorResponse)
  }
}
