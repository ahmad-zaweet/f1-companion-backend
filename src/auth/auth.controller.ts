import { Controller, Get, Post, Request, UseGuards } from '@nestjs/common';

import { AuthService } from './auth.service';
import { LocalAuthGuard } from './auth-guards/local-auth.guard';
import { AuthenticatedGuard } from './auth-guards/authenticated.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Request() req: any) {
    return {
      user: req.user,
      message: 'User logged in.',
    };
  }

  @Get('logout')
  logout(@Request() req: any): any {
    req.session.destroy();
    return { msg: 'The user session has ended' };
  }

  @UseGuards(AuthenticatedGuard)
  @Get('profile')
  getProfile(@Request() req: any) {
    return req.user;
  }
}
