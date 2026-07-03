import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/auth";
import { AppError } from "../lib/errors";

export interface AuthRequest extends Request {
  userId?: string;
  userPhone?: string;
}

export function requireAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required", "UNAUTHORIZED"));
  }
  try {
    const payload = verifyAccessToken(header.slice(7));
    req.userId = payload.sub;
    req.userPhone = payload.phone;
    next();
  } catch {
    next(new AppError(401, "Invalid or expired token", "UNAUTHORIZED"));
  }
}
