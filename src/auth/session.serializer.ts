import { Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';
import { User } from '@prisma/client';

type UserWithoutPassword = Omit<User, 'password'>;

@Injectable()
export class SessionSerializer extends PassportSerializer {
  serializeUser(
    user: UserWithoutPassword,
    done: (err: Error | undefined, user: UserWithoutPassword) => void,
  ): any {
    done(undefined, user);
  }

  deserializeUser(
    payload: UserWithoutPassword,
    done: (err: Error | undefined, payload: UserWithoutPassword) => void,
  ): any {
    done(undefined, payload);
  }
}
