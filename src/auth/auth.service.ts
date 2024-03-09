import { Injectable, NotFoundException } from '@nestjs/common';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne({ username: username });
    if (!user) {
      throw new NotFoundException(
        `No user was found with the specified username '${username}'.`,
      );
    }
    const isPasswordValid = await argon2.verify(user.password, pass);
    if (user && isPasswordValid) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }
}
