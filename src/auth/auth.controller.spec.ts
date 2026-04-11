import { Logger } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import type { Request } from "express"
import { Role } from "@/generated/prisma/client"
import { AuthController } from "./auth.controller"
import { AuthService } from "./auth.service"

type RequestWithUser = Request & {
  user: {
    id: string
    username: string
    name: string | null
    role: Role
    createdAt: Date
    updatedAt: Date
  }
  session: { destroy: (cb: (err: Error | null) => void) => void }
}

describe("AuthController", () => {
  let controller: AuthController
  const mockAuthService = { validateUser: jest.fn() }
  const mockLogger = { log: jest.fn(), error: jest.fn(), warn: jest.fn() }

  const testUser = {
    id: "user-uuid",
    username: "testuser",
    name: "Test User",
    role: Role.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const makeRequest = (user: typeof testUser): RequestWithUser =>
    ({ user, session: { destroy: jest.fn() } }) as unknown as RequestWithUser

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile()
    controller = module.get<AuthController>(AuthController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("login", () => {
    it("should return the user from request.user with a success message", async () => {
      const req = makeRequest(testUser)
      const result = await controller.login(req)
      expect(result).toEqual({ user: testUser, message: "User logged in." })
      expect(mockLogger.log).toHaveBeenCalledWith(
        expect.stringContaining("testuser"),
        AuthController.name,
      )
    })
  })

  describe("logout", () => {
    it("should destroy the session and return a success message", async () => {
      const destroyFn = jest.fn((cb: (err: Error | null) => void) => cb(null))
      const req = {
        user: testUser,
        session: { destroy: destroyFn },
      } as unknown as RequestWithUser
      const result = await controller.logout(req)
      expect(destroyFn).toHaveBeenCalled()
      expect(result).toEqual({ msg: "The user session has ended" })
      expect(mockLogger.log).toHaveBeenCalledWith(
        expect.stringContaining("testuser"),
        AuthController.name,
      )
    })

    it("should log an error when session destruction fails", async () => {
      const destroyFn = jest.fn((cb: (err: Error | null) => void) =>
        cb(new Error("Session error")),
      )
      const req = {
        user: testUser,
        session: { destroy: destroyFn },
      } as unknown as RequestWithUser
      const result = await controller.logout(req)
      expect(result).toEqual({ msg: "The user session has ended" })
      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining("testuser"),
        AuthController.name,
      )
    })
  })

  describe("getProfile", () => {
    it("should return request.user", async () => {
      const req = makeRequest(testUser)
      const result = await controller.getProfile(req)
      expect(result).toEqual(testUser)
      expect(mockLogger.log).toHaveBeenCalledWith(
        expect.stringContaining("testuser"),
        AuthController.name,
      )
    })
  })
})
