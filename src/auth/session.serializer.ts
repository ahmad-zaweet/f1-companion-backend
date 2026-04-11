import { Injectable } from "@nestjs/common"
import { PassportSerializer } from "@nestjs/passport"

import { User } from "@/generated/prisma/client"

type UserWithoutPassword = Omit<User, "password">

@Injectable()
export class SessionSerializer extends PassportSerializer {
  serializeUser(
    user: UserWithoutPassword,
    done: (err: Error | undefined, user: UserWithoutPassword) => void,
  ): void {
    done(undefined, user)
  }

  deserializeUser(
    payload: UserWithoutPassword,
    done: (err: Error | undefined, payload: UserWithoutPassword) => void,
  ): void {
    done(undefined, payload)
  }
}
