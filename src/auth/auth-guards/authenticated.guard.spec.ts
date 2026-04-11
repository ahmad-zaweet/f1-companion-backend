import { ExecutionContext } from "@nestjs/common"
import { AuthenticatedGuard } from "@/auth/auth-guards/authenticated.guard"

describe("AuthenticatedGuard", () => {
  let guard: AuthenticatedGuard

  beforeEach(() => {
    guard = new AuthenticatedGuard()
  })

  it("should be defined", () => {
    expect(guard).toBeDefined()
  })

  describe("canActivate", () => {
    const createMockContext = (isAuthenticated: boolean): ExecutionContext => {
      const request = {
        isAuthenticated: jest.fn().mockReturnValue(isAuthenticated),
      }
      return {
        switchToHttp: () => ({ getRequest: () => request }),
      } as unknown as ExecutionContext
    }

    it("should return true when request.isAuthenticated() returns true", () => {
      const context = createMockContext(true)

      const result = guard.canActivate(context)

      expect(result).toBe(true)
    })

    it("should return false when request.isAuthenticated() returns false", () => {
      const context = createMockContext(false)

      const result = guard.canActivate(context)

      expect(result).toBe(false)
    })

    it("should call request.isAuthenticated()", () => {
      const request = {
        isAuthenticated: jest.fn().mockReturnValue(true),
      }
      const context = {
        switchToHttp: () => ({ getRequest: () => request }),
      } as unknown as ExecutionContext

      guard.canActivate(context)

      expect(request.isAuthenticated).toHaveBeenCalled()
    })
  })
})
