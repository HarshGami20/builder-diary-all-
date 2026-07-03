import { Router, type IRouter } from "express";
import { z } from "zod";
import { prisma } from "../db";
import {
  generateOtp,
  generateRefreshToken,
  hashOtp,
  refreshTokenExpiry,
  signAccessToken,
} from "../lib/auth";
import { AppError } from "../lib/errors";
import { normalizePhone } from "../lib/phone";
import { sendWhatsAppOtp } from "../lib/whatsapp";
import type { AuthRequest } from "../middleware/auth";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

const sendOtpSchema = z.object({
  phone: z.string().min(10),
});

const verifyOtpSchema = z.object({
  phone: z.string().min(10),
  otp: z.string().length(6),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

router.post("/otp/send", async (req, res, next) => {
  try {
    const { phone: rawPhone } = sendOtpSchema.parse(req.body);
    const phone = normalizePhone(rawPhone);

    const recent = await prisma.otpSession.findFirst({
      where: { phone, createdAt: { gte: new Date(Date.now() - 60_000) } },
      orderBy: { createdAt: "desc" },
    });
    if (recent) {
      throw new AppError(429, "Please wait before requesting another OTP", "RATE_LIMITED");
    }

    const otp = generateOtp();
    await prisma.otpSession.create({
      data: {
        phone,
        otpHash: hashOtp(otp),
        expiresAt: new Date(Date.now() + 5 * 60_000),
      },
    });

    await sendWhatsAppOtp({ phone, otp });

    res.json({
      success: true,
      message: "OTP sent via WhatsApp",
      expiresIn: 300,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/otp/verify", async (req, res, next) => {
  try {
    const { phone: rawPhone, otp } = verifyOtpSchema.parse(req.body);
    const phone = normalizePhone(rawPhone);

    const session = await prisma.otpSession.findFirst({
      where: { phone, expiresAt: { gte: new Date() } },
      orderBy: { createdAt: "desc" },
    });

    if (!session) {
      throw new AppError(400, "OTP expired or not found. Request a new one.", "OTP_EXPIRED");
    }
    if (session.attempts >= 5) {
      throw new AppError(400, "Too many attempts. Request a new OTP.", "OTP_LOCKED");
    }

    if (session.otpHash !== hashOtp(otp)) {
      await prisma.otpSession.update({
        where: { id: session.id },
        data: { attempts: { increment: 1 } },
      });
      throw new AppError(400, "Invalid OTP", "OTP_INVALID");
    }

    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({ data: { phone } });
    }

    await prisma.projectMember.updateMany({
      where: { invitedPhone: phone, status: "PENDING" },
      data: { userId: user.id },
    });

    const refreshToken = generateRefreshToken();
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: refreshTokenExpiry(),
      },
    });

    const accessToken = signAccessToken(user.id, user.phone);

    res.json({
      accessToken,
      refreshToken,
      user: { id: user.id, phone: user.phone, name: user.name },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/refresh", async (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new AppError(401, "Invalid refresh token", "UNAUTHORIZED");
    }

    const accessToken = signAccessToken(stored.user.id, stored.user.phone);
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string().optional() }).parse(req.body);
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    } else if (req.userId) {
      await prisma.refreshToken.deleteMany({ where: { userId: req.userId } });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) throw new AppError(404, "User not found");
    res.json({ id: user.id, phone: user.phone, name: user.name });
  } catch (err) {
    next(err);
  }
});

export default router;
