import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { Request } from "express"
import { User } from "@/generated/prisma/client"
import { Role } from "@/generated/prisma/enums"

import { ROLES_KEY } from "./roles.decorator"

interface RequestWithUser extends Request {
  user: Omit<User, "password">
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!requiredRoles) {
      return true
    }
    const request = context.switchToHttp().getRequest<RequestWithUser>()
    const user = request.user
    return user?.role ? requiredRoles.includes(user.role) : false
  }
}
