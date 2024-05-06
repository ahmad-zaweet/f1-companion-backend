import {
  Controller,
  Get,
  InternalServerErrorException,
  Post,
  Request,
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
import { v4 as uuidv4 } from 'uuid';

import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './auth-guards/local-auth.guard';
import { AuthenticatedGuard } from './auth-guards/authenticated.guard';
import {
  ForbiddenResponse,
  InternalServerErrorResponse,
} from '../_types/Responses';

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
   * @param authService - The AuthService instance used for handling user authentication and validation.
   */
  constructor(private readonly authService: AuthService) {}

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
  login(@Request() req: any) {
    try {
      return {
        user: req.user,
        message: 'User logged in.',
      };
    } catch {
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
  logout(@Request() req: any): any {
    req.session.destroy();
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
  getProfile(@Request() req: any) {
    return req.user;
  }
}
