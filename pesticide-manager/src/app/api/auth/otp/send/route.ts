import { NextResponse } from "next/server";
import {
  generateNumericOtp,
  hashToken,
  isValidPhone,
  normalizePhone,
  phoneLookupVariants,
} from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getSmsService } from "@/lib/sms";

const OTP_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 30;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      identifier?: string;
    } | null;

    const rawPhone = body?.identifier?.trim() ?? "";
    if (!rawPhone) {
      return NextResponse.json(
        { error: "Enter your phone number before requesting an OTP." },
        { status: 400 }
      );
    }

    if (rawPhone.includes("@") || !isValidPhone(rawPhone)) {
      return NextResponse.json(
        {
          error:
            "Enter a valid phone number (e.g. +91 98765 43210) to receive an SMS OTP.",
        },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhone(rawPhone);
    const tokenIdentifier = `otp:${normalizedPhone}`;

    let user;
    try {
      user = await prisma.user.findFirst({
        where: {
          phone: {
            in: phoneLookupVariants(rawPhone),
          },
        },
        select: { id: true },
      });
    } catch {
      return NextResponse.json(
        {
          error:
            "Database connection unavailable. Please configure PostgreSQL and try again.",
        },
        { status: 503 }
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          error:
            "No account is registered with this phone number. Create an account first.",
        },
        { status: 404 }
      );
    }

    const existingToken = await prisma.verificationToken.findFirst({
      where: { identifier: tokenIdentifier },
    });

    if (existingToken) {
      const issuedAtMs =
        existingToken.expires.getTime() - OTP_EXPIRY_MINUTES * 60 * 1000;
      const elapsedSeconds = Math.floor((Date.now() - issuedAtMs) / 1000);
      if (elapsedSeconds >= 0 && elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
        const retryAfterSeconds = RESEND_COOLDOWN_SECONDS - elapsedSeconds;
        return NextResponse.json(
          {
            error: `Please wait ${retryAfterSeconds}s before requesting another OTP.`,
            retryAfterSeconds,
          },
          { status: 429 }
        );
      }
    }

    const code = generateNumericOtp(6);
    const tokenHash = hashToken(`${normalizedPhone}:${code}`);
    const expires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.verificationToken.deleteMany({
      where: { identifier: tokenIdentifier },
    });

    await prisma.verificationToken.create({
      data: {
        identifier: tokenIdentifier,
        token: tokenHash,
        expires,
      },
    });

    const smsResult = await getSmsService().sendOtp({
      to: normalizedPhone,
      code,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    });

    if (!smsResult.success) {
      return NextResponse.json(
        {
          error:
            smsResult.error ??
            "Unable to send OTP via SMS right now. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      provider: smsResult.provider,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: RESEND_COOLDOWN_SECONDS,
      ...(smsResult.devCode ? { devCode: smsResult.devCode } : {}),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
