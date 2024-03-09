import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { Request } from 'express';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { GetUserParams } from './dto/params/get-user.params';
import { FindUserParams } from './dto/params/find-user.params';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedGuard } from '../auth/auth-guards/authenticated.guard';
import { UserEntity } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get()
  async getAllUsers(@Query() query: GetUsersDto): Promise<UserEntity[]> {
    const users = await this.usersService.findMany(query);
    return users.map((user) => new UserEntity(user));
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Post()
  async createUser(@Body() createUserDto: CreateUserDto): Promise<UserEntity> {
    return new UserEntity(await this.usersService.createUser(createUserDto));
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get(':userID')
  async getUserByID(@Param() params: GetUserParams): Promise<UserEntity> {
    const { userID } = params;

    const user = await this.usersService.findOne({ id: userID });
    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified ID '${userID}'.`,
      );
    }
    return new UserEntity(user);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Patch(':userID')
  async updateUser(
    @Param() params: GetUserParams,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserEntity> {
    const { userID } = params;
    const { username, name, role } = updateUserDto;
    const user = await this.usersService.updateUser({
      data: {
        username: username,
        name: name,
        role: role,
      },
      where: {
        id: userID,
      },
    });

    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified ID '${userID}'.`,
      );
    }

    return new UserEntity(user);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Delete(':userID')
  async deleteUser(
    @Param() params: GetUserParams,
    @Req() request: Request,
  ): Promise<UserEntity> {
    if ((request.user as User).id === params.userID) {
      throw new ConflictException(
        'Cannot delete user that is currently being used.',
      );
    }
    const { userID } = params;
    const user = await this.usersService.deleteUser({ id: userID });

    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified ID '${userID}'.`,
      );
    }
    return new UserEntity(user);
  }

  @Roles(Role.ADMIN)
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Get('find/by')
  async findUser(@Query() params: FindUserParams): Promise<UserEntity | null> {
    const { username } = params;

    const user = await this.usersService.findOne({ username: username });
    if (!user) {
      throw new NotFoundException(
        'No user was found the matches the provided filter.',
      );
    } else {
      return new UserEntity(user);
    }
  }
}
