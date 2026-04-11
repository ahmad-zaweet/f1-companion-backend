import { randomUUID } from "node:crypto"
import type { NextFunction, Request, Response } from "express"

declare module "express" {
  interface Request {
    correlationId: string
  }
}

export function correlationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (req.path.includes("/health")) {
    return next()
  }
  req.correlationId = req.headers["x-correlation-id"]
    ? String(req.headers["x-correlation-id"])
    : randomUUID()
  res.set("X-Correlation-Id", req.correlationId)
  next()
}
