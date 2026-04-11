import { ExecutionContext } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { RolesGuard } from "@/auth/roles.guard"
import { Role } from "@/generated/prisma/enums"

describe("RolesGuard", () => {
  let guard: RolesGuard
  let reflector: jest.Mocked<Reflector>

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    reflector = mockReflector as unknown as jest.Mocked<Reflector>
    guard = new RolesGuard(reflector)
  })

  it("should be defined", () => {
    expect(guard).toBeDefined()
  })

  describe("canActivate", () => {
    const createMockContext = (user?: { role: Role }) => {
      const request: { user?: { role: Role } } = { user }
      return {
        switchToHttp: () => ({ getRequest: () => request }),
        getHandler: jest.fn(),
        getClass: jest.fn(),
      } as unknown as ExecutionContext
    }

    it("should return true when no roles are set on the route", () => {
      reflector.getAllAndOverride.mockReturnValue(undefined)

      const context = createMockContext()
      const result = guard.canActivate(context)

      expect(result).toBe(true)
      expect(reflector.getAllAndOverride).toHaveBeenCalled()
    })

    it("should return true when the user has the required role", () => {
      reflector.getAllAndOverride.mockReturnValue([Role.ADMIN])

      const context = createMockContext({ role: Role.ADMIN })
      const result = guard.canActivate(context)

      expect(result).toBe(true)
    })

    it("should return true when the user has one of the required roles", () => {
      reflector.getAllAndOverride.mockReturnValue([Role.ADMIN, Role.USER])

      const context = createMockContext({ role: Role.USER })
      const result = guard.canActivate(context)

      expect(result).toBe(true)
    })

    it("should return false when the user does not have the required role", () => {
      reflector.getAllAndOverride.mockReturnValue([Role.ADMIN])

      const context = createMockContext({ role: Role.USER })
      const result = guard.canActivate(context)

      expect(result).toBe(false)
    })

    it("should return false when there is no user on the request", () => {
      reflector.getAllAndOverride.mockReturnValue([Role.ADMIN])

      const context = createMockContext(undefined)
      const result = guard.canActivate(context)

      expect(result).toBe(false)
    })

    it("should return false when the user has no role property", () => {
      reflector.getAllAndOverride.mockReturnValue([Role.ADMIN])

      const context = createMockContext({} as unknown as { role: Role })
      const result = guard.canActivate(context)

      expect(result).toBe(false)
    })
  })
})
