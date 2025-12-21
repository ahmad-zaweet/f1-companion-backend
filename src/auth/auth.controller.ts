import {
  Controller,
  Get,
  Inject,
  InternalServerErrorException,
  Logger,
  LoggerService,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

import { Role, User } from '@prisma/client';
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
} from '../_types/Responses';
import { AuthenticatedGuard } from './auth-guards/authenticated.guard';
import { LocalAuthGuard } from './auth-guards/local-auth.guard';

interface RequestWithUser extends Request {
  user: Omit<User, 'password'>;
}

@ApiTags('Auth')
@Controller('auth')
/**
 * AuthController is responsible for handling authentication-related requests.
 *
 * @description
 * This controller provides endpoints for user login, logout, and retrieving user profile.
 *
 *
 */
export class AuthController {
  /**
   * Creates an instance of the AuthController class.
   *
   * @constructor
   * @param loggerService - The LoggerService instance used for logging.
   */
  constructor(
    @Inject(Logger)
    private readonly loggerService: LoggerService,
  ) {}

  @ApiOperation({
    summary: 'Logs in a user',
    description:
      'Authenticates the user credentials and returns the user details along with a success message.',
  })
  @ApiOkResponse({
    description: 'User successfully logged in.',
    schema: {
      example: {
        user: {
          id: uuidv4(),
          username: 'john_doe',
          name: 'John Doe',
          role: Role.USER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        message: 'User logged in.',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Access denied. Invalid credentials provided.',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    },
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error and the message of the Internal Error (500) response ' +
      'that is returned when an internal error occurred.',
  })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  /**
   * Logs in a user.
   *
   * @param req - The request object.
   * @returns An object containing the logged-in user and a success message.
   */
  login(@Req() req: RequestWithUser) {
    try {
      this.loggerService.log(
        `User "${req.user.username}" logged in.`,
        AuthController.name,
      );

      return {
        user: req.user,
        message: 'User logged in.',
      };
    } catch {
      this.loggerService.error(
        `An error occurred in the login request for the user ${req.user.username}.`,
        AuthController.name,
      );
      throw new InternalServerErrorException(
        'An error occurred when attempting to log in.',
      );
    }
  }

  @ApiOperation({
    summary: 'Logs out a user',
    description:
      'Ends the user session and logs the user out of the application.',
  })
  @ApiOkResponse({
    description: 'User successfully logged out.',
    schema: {
      example: {
        message: 'The user session has ended.',
      },
    },
  })
  @ApiForbiddenResponse({
    type: ForbiddenResponse,
    description:
      'A JSON object containing the status code, error and the message of the Forbidden (403) response ' +
      'that is returned when a user is not authorized to access this endpoint (Not logged in).',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponse,
    description:
      'A JSON object containing the status code, error, and the message of the Internal Error (500) response that might be returned if an internal error occurs during logout.',
  })
  @UseGuards(AuthenticatedGuard)
  @Get('logout')
  /**
   * Logs out a user.
   *
   * @param req - The request object.
   * @returns An object with a message indicating that the user session has ended.
   */
  logout(@Req() req: RequestWithUser) {
    this.loggerService.log(
      `User "${req.user.username}" logged out.`,
      AuthController.name,
    );
    req.session.destroy((err) => {
      if (err) {
        this.loggerService.error(
          `An error occurred during logout for user ${req.user.username}.`,
          AuthController.name,
        );
      }
    });
    return { msg: 'The user session has ended' };
  }

  @ApiOperation({
    summary: 'Retrieve user profile',
    description: 'Fetches the profile details of the authenticated user.',
  })
  @ApiOkResponse({
    description: 'Profile retrieved successfully.',
    schema: {
      example: {
        id: uuidv4(),
        username: 'john_doe',
        name: 'John Doe',
        role: Role.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized access, user must be logged in.',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    },
  })
  @UseGuards(AuthenticatedGuard)
  @Get('profile')
  /**
   * Retrieves the user profile.
   *
   * @param req - The request object.
   * @returns The user profile.
   */
  getProfile(@Req() req: RequestWithUser) {
    this.loggerService.log(
      `Fetching profile details of the authenticated "${req.user.username}" user.`,
      AuthController.name,
    );
    return req.user;
  }
}
