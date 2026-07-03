import crypto from "crypto";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env["JWT_SECRET"] ?? "dev-secret-change-in-production";
const ACCESS_TTL = "7d";
const REFRESH_TTL_DAYS = 30;

export interface TokenPayload {
  sub: string;
  phone: string;
}

export function signAccessToken(userId: string, phone: string): string {
  return jwt.sign({ sub: userId, phone } satisfies TokenPayload, JWT_SECRET, {
    expiresIn: ACCESS_TTL,
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
  if (!payload.sub || !payload.phone) {
    throw new Error("Invalid token payload");
  }
  return payload;
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

export function refreshTokenExpiry(): Date {
  const d = new Date();
  d.setDate(d.getDate() + REFRESH_TTL_DAYS);
  return d;
}

export function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}
