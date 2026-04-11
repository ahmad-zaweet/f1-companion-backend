import { Logger } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import * as argon2 from "argon2"
import { when } from "jest-when"
import { PrismaService } from "@/common/prisma.service"
import { Prisma, Role } from "@/generated/prisma/client"
import { createMockPrisma } from "@/test-utils/prisma-mock.factory"
import {
  adminUserFixture,
  createTestUser,
  regularUserFixture,
} from "@/test-utils/user.fixture"
import { UsersService } from "@/users/users.service"

jest.mock("argon2")

describe("UsersService", () => {
  let service: UsersService
  const mockPrisma = createMockPrisma(["user"])
  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    verbose: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()
    ;(argon2.hash as jest.Mock).mockResolvedValue("$argon2id$v=hashed_password")

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        { provide: Logger, useValue: mockLogger },
        UsersService,
      ],
    }).compile()

    service = module.get<UsersService>(UsersService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("createUser", () => {
    it("should hash the password before creating the user", async () => {
      const createData: Prisma.UserCreateInput = {
        username: "new_user",
        password: "plainTextPassword",
        name: "New User",
        role: Role.USER,
      }

      when(mockPrisma.client.user.create)
        .calledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              username: "new_user",
              password: "$argon2id$v=hashed_password",
            }),
          }),
        )
        .mockResolvedValue(regularUserFixture)

      await service.createUser(createData)

      expect(argon2.hash).toHaveBeenCalledWith("plainTextPassword")
    })

    it("should call user.create with hashed password and return the created user", async () => {
      const createData: Prisma.UserCreateInput = {
        username: "new_user",
        password: "plainTextPassword",
        name: "New User",
        role: Role.USER,
      }

      const createdUser = createTestUser({
        id: "new-uuid",
        username: "new_user",
        name: "New User",
        role: Role.USER,
      })

      when(mockPrisma.client.user.create)
        .calledWith({
          data: {
            username: "new_user",
            password: "$argon2id$v=hashed_password",
            name: "New User",
            role: Role.USER,
          },
        })
        .mockResolvedValue(createdUser)

      const result = await service.createUser(createData)

      expect(result).toEqual(createdUser)
    })

    it("should log password hashing completion and user creation success", async () => {
      const createdUser = createTestUser({ username: "logged_user" })

      const createData: Prisma.UserCreateInput = {
        username: "logged_user",
        password: "password123",
        role: Role.USER,
      }

      when(mockPrisma.client.user.create)
        .calledWith(expect.anything())
        .mockResolvedValue(createdUser)

      await service.createUser(createData)

      expect(mockLogger.log).toHaveBeenCalledWith(
        "Password hashing complete for user: logged_user.",
        "UsersService",
      )
      expect(mockLogger.log).toHaveBeenCalledWith(
        "Creating a new user with username: logged_user",
        "UsersService",
      )
      expect(mockLogger.log).toHaveBeenCalledWith(
        "User created successfully: logged_user",
        "UsersService",
      )
    })

    it("should re-throw PrismaClientKnownRequestError with code P2002 (unique constraint violation)", async () => {
      const createData: Prisma.UserCreateInput = {
        username: "duplicate_user",
        password: "password123",
        role: Role.USER,
      }

      const uniqueConstraintError = new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed on the fields: (`username`)",
        { code: "P2002", clientVersion: "0.0.0" },
      )

      mockPrisma.client.user.create.mockRejectedValue(uniqueConstraintError)

      await expect(service.createUser(createData)).rejects.toBe(
        uniqueConstraintError,
      )
      expect(mockLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "Cannot create user due to a unique constraint violation",
        ),
        "UsersService",
      )
    })

    it("should re-throw unknown errors and log the failure", async () => {
      const createData: Prisma.UserCreateInput = {
        username: "error_user",
        password: "password123",
        role: Role.USER,
      }

      const unknownError = new Error("Database connection lost")
      mockPrisma.client.user.create.mockRejectedValue(unknownError)

      await expect(service.createUser(createData)).rejects.toBe(unknownError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An unknown error occurred in creating the user with the provided data.",
        "UsersService",
      )
    })
  })

  describe("findMany", () => {
    it("should call user.findMany with the provided params and return an array of users", async () => {
      const usersArray = [regularUserFixture, adminUserFixture]

      when(mockPrisma.client.user.findMany)
        .calledWith({})
        .mockResolvedValue(usersArray)

      const result = await service.findMany({})

      expect(result).toEqual(usersArray)
      expect(mockPrisma.client.user.findMany).toHaveBeenCalledWith({})
    })

    it("should forward pagination and filtering params to findMany", async () => {
      const filteredUsers = [adminUserFixture]

      when(mockPrisma.client.user.findMany)
        .calledWith({
          skip: 0,
          take: 10,
          where: { role: Role.ADMIN },
        })
        .mockResolvedValue(filteredUsers)

      const result = await service.findMany({
        skip: 0,
        take: 10,
        where: { role: Role.ADMIN },
      })

      expect(result).toEqual(filteredUsers)
      expect(mockPrisma.client.user.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        where: { role: Role.ADMIN },
      })
    })

    it("should re-throw errors and log the failure", async () => {
      const dbError = new Error("Database timeout")
      mockPrisma.client.user.findMany.mockRejectedValue(dbError)

      await expect(service.findMany({})).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred in fetching multiple users.",
        "UsersService",
      )
    })
  })

  describe("findOne", () => {
    it("should call user.findUnique with the given where clause and return the user", async () => {
      when(mockPrisma.client.user.findUnique)
        .calledWith({ where: { id: regularUserFixture.id } })
        .mockResolvedValue(regularUserFixture)

      const result = await service.findOne({ id: regularUserFixture.id })

      expect(result).toEqual(regularUserFixture)
      expect(mockPrisma.client.user.findUnique).toHaveBeenCalledWith({
        where: { id: regularUserFixture.id },
      })
    })

    it("should return null when no user matches the given ID", async () => {
      when(mockPrisma.client.user.findUnique)
        .calledWith({ where: { id: "non-existent" } })
        .mockResolvedValue(null)

      const result = await service.findOne({ id: "non-existent" })

      expect(result).toBeNull()
    })

    it("should re-throw errors and log the failure", async () => {
      const dbError = new Error("Database timeout")
      mockPrisma.client.user.findUnique.mockRejectedValue(dbError)

      await expect(service.findOne({ id: "any" })).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred when fetching a single user based on the unique constraints.",
        "UsersService",
      )
    })
  })

  describe("updateUser", () => {
    it("should call user.update with the provided params and return the updated user", async () => {
      const updatedUser = { ...regularUserFixture, name: "Updated Name" }
      const updateParams = {
        where: { id: regularUserFixture.id },
        data: { name: "Updated Name" },
      }

      when(mockPrisma.client.user.update)
        .calledWith(updateParams)
        .mockResolvedValue(updatedUser)

      const result = await service.updateUser(updateParams)

      expect(result).toEqual(updatedUser)
      expect(mockPrisma.client.user.update).toHaveBeenCalledWith(updateParams)
    })

    it("should return null when the user to update is not found", async () => {
      const updateParams = {
        where: { id: "non-existent" },
        data: { name: "Ghost" },
      }

      when(mockPrisma.client.user.update)
        .calledWith(updateParams)
        .mockResolvedValue(null)

      const result = await service.updateUser(updateParams)

      expect(result).toBeNull()
    })

    it("should re-throw errors and log the failure", async () => {
      const updateParams = {
        where: { id: regularUserFixture.id },
        data: { name: "Error User" },
      }
      const dbError = new Error("Update failed")
      mockPrisma.client.user.update.mockRejectedValue(dbError)

      await expect(service.updateUser(updateParams)).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred when attempting to update the specified user.",
      )
    })
  })

  describe("deleteUser", () => {
    it("should call user.delete with the given where clause and return the deleted user", async () => {
      when(mockPrisma.client.user.delete)
        .calledWith({ where: { id: regularUserFixture.id } })
        .mockResolvedValue(regularUserFixture)

      const result = await service.deleteUser({ id: regularUserFixture.id })

      expect(result).toEqual(regularUserFixture)
      expect(mockPrisma.client.user.delete).toHaveBeenCalledWith({
        where: { id: regularUserFixture.id },
      })
    })

    it("should return null when the user to delete is not found", async () => {
      when(mockPrisma.client.user.delete)
        .calledWith({ where: { id: "non-existent" } })
        .mockResolvedValue(null)

      const result = await service.deleteUser({ id: "non-existent" })

      expect(result).toBeNull()
    })

    it("should re-throw errors and log the failure", async () => {
      const dbError = new Error("Delete failed")
      mockPrisma.client.user.delete.mockRejectedValue(dbError)

      await expect(
        service.deleteUser({ id: regularUserFixture.id }),
      ).rejects.toBe(dbError)
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred when attempting to delete user.",
        "UsersService",
      )
    })
  })
})
