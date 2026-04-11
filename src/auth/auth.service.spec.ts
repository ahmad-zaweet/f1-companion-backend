import { NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import * as argon2 from "argon2"
import { regularUserFixture } from "@/test-utils/user.fixture"
import { UsersService } from "../users/users.service"
import { AuthService } from "./auth.service"

jest.mock("argon2")

describe("AuthService", () => {
  let service: AuthService
  let usersService: jest.Mocked<UsersService>

  const mockUsersService = {
    findOne: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile()

    service = module.get<AuthService>(AuthService)
    usersService = module.get(UsersService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("validateUser", () => {
    it("should return the user object without password when credentials are valid", async () => {
      const plainPassword = "securePassword123"
      const hashedPassword = "$argon2id$v=hashed_password"
      const user = { ...regularUserFixture, password: hashedPassword }

      mockUsersService.findOne.mockResolvedValue(user)
      ;(argon2.verify as jest.Mock).mockResolvedValue(true)

      const result = await service.validateUser(
        regularUserFixture.username,
        plainPassword,
      )

      expect(result).toEqual({
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })
      expect(result).not.toHaveProperty("password")
      expect(usersService.findOne).toHaveBeenCalledWith({
        username: regularUserFixture.username,
      })
      expect(argon2.verify).toHaveBeenCalledWith(hashedPassword, plainPassword)
    })

    it("should return null when the password does not match", async () => {
      const hashedPassword = "$argon2id$v=hashed_password"
      const user = { ...regularUserFixture, password: hashedPassword }

      mockUsersService.findOne.mockResolvedValue(user)
      ;(argon2.verify as jest.Mock).mockResolvedValue(false)

      const result = await service.validateUser(
        regularUserFixture.username,
        "wrongPassword",
      )

      expect(result).toBeNull()
      expect(usersService.findOne).toHaveBeenCalledWith({
        username: regularUserFixture.username,
      })
      expect(argon2.verify).toHaveBeenCalledWith(
        hashedPassword,
        "wrongPassword",
      )
    })

    it("should throw NotFoundException when no user is found with the given username", async () => {
      mockUsersService.findOne.mockResolvedValue(null)

      await expect(
        service.validateUser("nonexistent_user", "anyPassword"),
      ).rejects.toThrow(NotFoundException)

      await expect(
        service.validateUser("nonexistent_user", "anyPassword"),
      ).rejects.toThrow(
        "No user was found with the specified username 'nonexistent_user'.",
      )
      expect(argon2.verify).not.toHaveBeenCalled()
    })
  })
})
