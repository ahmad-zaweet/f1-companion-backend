import {
  ArgumentsHost,
  BadRequestException,
  HttpException,
  HttpStatus,
} from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { Request, Response } from "express"
import { HttpExceptionFilter } from "./http-exception.filter"

describe("HttpExceptionFilter", () => {
  let filter: HttpExceptionFilter

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HttpExceptionFilter],
    }).compile()

    filter = module.get<HttpExceptionFilter>(HttpExceptionFilter)
  })

  it("should be defined", () => {
    expect(filter).toBeDefined()
  })

  describe("catch", () => {
    let mockResponse: Partial<Response>
    let mockRequest: Partial<Request>
    let mockArgumentsHost: Partial<ArgumentsHost>
    let jsonPayload: Record<string, unknown>

    beforeEach(() => {
      jsonPayload = {}
      mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockImplementation((body) => {
          jsonPayload = body
          return mockResponse
        }),
      }
      mockRequest = {
        method: "GET",
        url: "/api/v1/drivers/42",
      }
      mockArgumentsHost = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: () => mockResponse,
          getRequest: () => mockRequest,
        }),
      }
    })

    it("should handle HttpException with string response", () => {
      const exception = new HttpException("Not found", HttpStatus.NOT_FOUND)

      filter.catch(exception, mockArgumentsHost as ArgumentsHost)

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND)
      expect(jsonPayload.statusCode).toBe(HttpStatus.NOT_FOUND)
      expect(jsonPayload.error).toBe("Not Found")
      expect(jsonPayload.message).toBe("Not found")
      expect(jsonPayload.path).toBe("/api/v1/drivers/42")
      expect(jsonPayload.timestamp).toBeDefined()
      expect(jsonPayload.correlationId).toBeDefined()
    })

    it("should handle HttpException with object response containing message array", () => {
      const exception = new BadRequestException({
        statusCode: 400,
        message: ["email must be an email", "name should not be empty"],
        error: "Bad Request",
      })

      filter.catch(exception, mockArgumentsHost as ArgumentsHost)

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST)
      expect(jsonPayload.statusCode).toBe(HttpStatus.BAD_REQUEST)
      expect(jsonPayload.error).toBe("Bad Request")
      expect(jsonPayload.message).toBe(
        "email must be an email, name should not be empty",
      )
      expect(jsonPayload.path).toBe("/api/v1/drivers/42")
    })

    it("should handle unknown exceptions as 500 Internal Server Error", () => {
      const error = new Error("Something went wrong")

      filter.catch(error, mockArgumentsHost as ArgumentsHost)

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      )
      expect(jsonPayload.statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR)
      expect(jsonPayload.error).toBe("Internal Server Error")
      expect(jsonPayload.message).toBe("Internal Server Error")
      expect(jsonPayload.path).toBe("/api/v1/drivers/42")
      expect(jsonPayload.correlationId).toBeDefined()
    })

    it("should include a valid UUID correlationId", () => {
      const exception = new HttpException(
        "Unauthorized",
        HttpStatus.UNAUTHORIZED,
      )
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

      filter.catch(exception, mockArgumentsHost as ArgumentsHost)

      expect(jsonPayload.correlationId).toMatch(uuidRegex)
    })

    it("should include an ISO 8601 timestamp", () => {
      const exception = new HttpException("Forbidden", HttpStatus.FORBIDDEN)

      filter.catch(exception, mockArgumentsHost as ArgumentsHost)

      const timestamp = jsonPayload.timestamp as string
      expect(new Date(timestamp).toISOString()).toBe(timestamp)
    })

    it("should use the correlationId from the request when present", () => {
      ;(mockRequest as Record<string, unknown>).correlationId = "my-custom-id"
      const exception = new HttpException("Not found", HttpStatus.NOT_FOUND)

      filter.catch(exception, mockArgumentsHost as ArgumentsHost)

      expect(jsonPayload.correlationId).toBe("my-custom-id")
    })

    it("should generate a UUID correlationId when request has no correlationId", () => {
      const exception = new HttpException("Not found", HttpStatus.NOT_FOUND)
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

      filter.catch(exception, mockArgumentsHost as ArgumentsHost)

      expect(jsonPayload.correlationId).toMatch(uuidRegex)
    })
  })
})
