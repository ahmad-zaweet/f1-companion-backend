import type { CallHandler, ExecutionContext } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import type { Request, Response } from "express"
import { of, throwError } from "rxjs"
import { LoggingInterceptor } from "./logging.interceptor"

describe("LoggingInterceptor", () => {
  let interceptor: LoggingInterceptor

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LoggingInterceptor],
    }).compile()

    interceptor = module.get<LoggingInterceptor>(LoggingInterceptor)
  })

  it("should be defined", () => {
    expect(interceptor).toBeDefined()
  })

  describe("intercept", () => {
    let mockExecutionContext: jest.Mocked<ExecutionContext>
    let mockCallHandler: jest.Mocked<CallHandler<unknown>>
    let mockRequest: Partial<Request> & { correlationId?: string }
    let mockResponse: Partial<Response>

    beforeEach(() => {
      mockRequest = {
        method: "GET",
        url: "/api/v1/drivers",
        correlationId: "test-correlation-id",
      }
      mockResponse = { statusCode: 200 }

      mockExecutionContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as unknown as jest.Mocked<ExecutionContext>

      mockCallHandler = {
        handle: jest.fn(),
      }
    })

    it("should log incoming request", (done) => {
      mockCallHandler.handle.mockReturnValue(of({ id: 1 }))

      // @ts-expect-error accessing private property for testing
      const spy = jest.spyOn(interceptor.logger, "log")

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(spy).toHaveBeenCalledWith(
            expect.stringContaining(
              "[test-correlation-id] <-- GET /api/v1/drivers",
            ),
          )
          done()
        },
      })
    })

    it("should log request completion with status code and response time", (done) => {
      mockCallHandler.handle.mockReturnValue(of({ id: 1 }))

      // @ts-expect-error accessing private property for testing
      const spy = jest.spyOn(interceptor.logger, "log")

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(spy).toHaveBeenCalledWith(
            expect.stringContaining(
              "[test-correlation-id] --> GET /api/v1/drivers 200",
            ),
          )
          expect(spy).toHaveBeenCalledWith(expect.stringMatching(/\d+ms$/))
          done()
        },
      })
    })

    it("should forward the emitted value from the call handler", (done) => {
      const testData = { id: 1, name: "Lewis Hamilton" }
      mockCallHandler.handle.mockReturnValue(of(testData))

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (value) => {
          expect(value).toEqual(testData)
          done()
        },
      })
    })

    it("should handle requests without correlation ID gracefully", (done) => {
      delete (mockRequest as Partial<typeof mockRequest>).correlationId

      mockCallHandler.handle.mockReturnValue(of({ id: 1 }))

      // @ts-expect-error accessing private property for testing
      const spy = jest.spyOn(interceptor.logger, "log")

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        complete: () => {
          expect(spy).toHaveBeenCalledWith(
            expect.stringContaining("[undefined] <-- GET /api/v1/drivers"),
          )
          done()
        },
      })
    })

    it("should still complete when the call handler errors", (done) => {
      const error = new Error("Test error")
      mockCallHandler.handle.mockReturnValue(throwError(() => error))

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        error: (err) => {
          expect(err).toBe(error)
          done()
        },
      })
    })
  })
})
