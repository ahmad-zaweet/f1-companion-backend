import {
  ConflictException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import type { Request } from "express"
import { Role } from "@/generated/prisma/client"
import { CreateUserDto } from "./dto/create-user.dto"
import { FindUserParams } from "./dto/params/find-user.params"
import { UserEntity } from "./entities/user.entity"
import { UsersController } from "./users.controller"
import { UsersService } from "./users.service"

describe("UsersController", () => {
  let controller: UsersController
  const mockUsersService = {
    findMany: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    findOne: jest.fn(),
    createUser: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  }
  const mockLogger = { log: jest.fn(), error: jest.fn(), warn: jest.fn() }

  const testUser = {
    id: "user-uuid-1",
    username: "test_user",
    password: "hashed_password",
    name: "Test User",
    role: Role.USER,
    createdAt: new Date("2024-01-01T00:00:00.000Z"),
    updatedAt: new Date("2024-01-01T00:00:00.000Z"),
  }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: mockUsersService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile()
    controller = module.get<UsersController>(UsersController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("getUsers", () => {
    it("should return an array of UserEntity", async () => {
      mockUsersService.findMany.mockResolvedValue([testUser])
      const result = await controller.getUsers({})
      expect(result.data).toHaveLength(1)
      expect(result.data[0]).toBeInstanceOf(UserEntity)
    })

    it("should throw InternalServerErrorException on service failure", async () => {
      mockUsersService.findMany.mockRejectedValue(new Error("DB error"))
      await expect(controller.getUsers({})).rejects.toThrow(
        InternalServerErrorException,
      )
      expect(mockLogger.error).toHaveBeenCalledWith(
        "An error occurred when attempting to retrieve multiple users.",
        UsersController.name,
      )
    })
  })

  describe("createUser", () => {
    it("should create and return a UserEntity", async () => {
      const createDto: CreateUserDto = {
        username: "new_user",
        password: "password123",
        name: "New User",
        role: Role.USER,
      }
      mockUsersService.createUser.mockResolvedValue(testUser)
      const result = await controller.createUser(createDto)
      expect(result).toBeInstanceOf(UserEntity)
      expect(mockUsersService.createUser).toHaveBeenCalledWith(createDto)
    })
  })

  describe("getUserByID", () => {
    it("should return a UserEntity when found", async () => {
      mockUsersService.findOne.mockResolvedValue(testUser)
      const result = await controller.getUserByID({ userID: "user-uuid-1" })
      expect(result).toBeInstanceOf(UserEntity)
      expect(mockUsersService.findOne).toHaveBeenCalledWith({
        id: "user-uuid-1",
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockUsersService.findOne.mockResolvedValue(null)
      await expect(
        controller.getUserByID({ userID: "non-existent" }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("updateUser", () => {
    it("should update and return a UserEntity when found", async () => {
      const updated = { ...testUser, name: "Updated Name" }
      mockUsersService.updateUser.mockResolvedValue(updated)
      const result = await controller.updateUser(
        { userID: "user-uuid-1" },
        { name: "Updated Name" },
      )
      expect(result).toBeInstanceOf(UserEntity)
      expect(mockUsersService.updateUser).toHaveBeenCalledWith({
        data: { name: "Updated Name" },
        where: { id: "user-uuid-1" },
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockUsersService.updateUser.mockResolvedValue(null)
      await expect(
        controller.updateUser({ userID: "non-existent" }, { name: "Ghost" }),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("deleteUser", () => {
    it("should delete and return a UserEntity when found", async () => {
      mockUsersService.deleteUser.mockResolvedValue(testUser)
      const req = { user: { id: "admin-uuid" } } as unknown as Request
      const result = await controller.deleteUser({ userID: "user-uuid-1" }, req)
      expect(result).toBeInstanceOf(UserEntity)
      expect(mockUsersService.deleteUser).toHaveBeenCalledWith({
        id: "user-uuid-1",
      })
    })

    it("should throw ConflictException when trying to delete oneself", async () => {
      const req = { user: { id: "user-uuid-1" } } as unknown as Request
      await expect(
        controller.deleteUser({ userID: "user-uuid-1" }, req),
      ).rejects.toThrow(ConflictException)
      expect(mockUsersService.deleteUser).not.toHaveBeenCalled()
    })

    it("should throw NotFoundException when user not found", async () => {
      mockUsersService.deleteUser.mockResolvedValue(null)
      const req = { user: { id: "admin-uuid" } } as unknown as Request
      await expect(
        controller.deleteUser({ userID: "non-existent" }, req),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("getUserByUsername", () => {
    it("should return a UserEntity when found", async () => {
      mockUsersService.findOne.mockResolvedValue(testUser)
      const result = await controller.getUserByUsername({
        username: "test_user",
      } as FindUserParams)
      expect(result).toBeInstanceOf(UserEntity)
      expect(mockUsersService.findOne).toHaveBeenCalledWith({
        username: "test_user",
      })
    })

    it("should throw NotFoundException when not found", async () => {
      mockUsersService.findOne.mockResolvedValue(null)
      await expect(
        controller.getUserByUsername({ username: "nobody" } as FindUserParams),
      ).rejects.toThrow(NotFoundException)
    })
  })
})
