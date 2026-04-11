import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from "@nestjs/common"
import type { Request, Response } from "express"
import { finalize, Observable, tap } from "rxjs"

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name)

  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const httpCtx = context.switchToHttp()
    const request = httpCtx.getRequest<Request>()
    const response = httpCtx.getResponse<Response>()

    const { method, url } = request
    const correlationId = (request as Request & { correlationId?: string })
      .correlationId

    const now = Date.now()

    this.logger.log(`[${correlationId}] <-- ${method} ${url}`)

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - now
        this.logger.log(
          `[${correlationId}] --> ${method} ${url} ${response.statusCode} — ${responseTime}ms`,
        )
      }),
      finalize(() => {
        // finalize runs even if the stream errors, ensuring we log the duration
        // The status code and error logging are handled by the exception filter
      }),
    )
  }
}
