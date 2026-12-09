import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hashToken, isValidEmail } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

const RESET_EXPIRY_MINUTES = 30;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      email?: string;
    } | null;

    const email = body?.email?.trim().toLowerCase() ?? "";
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    let user;
    try {
      user = await prisma.user.findFirst({
        where: {
          email: {
            equals: email,
            mode: "insensitive",
          },
        },
        select: { id: true, email: true },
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

    let devResetUrl: string | undefined;

    if (user?.email) {
      const rawToken = crypto.randomBytes(24).toString("hex");
      const tokenHash = hashToken(`reset:${email}:${rawToken}`);
      const identifier = `reset:${email}`;
      const expires = new Date(Date.now() + RESET_EXPIRY_MINUTES * 60 * 1000);

      await prisma.verificationToken.deleteMany({
        where: { identifier },
      });

      await prisma.verificationToken.create({
        data: {
          identifier,
          token: tokenHash,
          expires,
        },
      });

      if (process.env.NODE_ENV !== "production") {
        devResetUrl = `/forgot-password?email=${encodeURIComponent(
          email
        )}&token=${encodeURIComponent(rawToken)}`;
        console.info(
          `[Auth:ForgotPassword] Dev reset link for ${email}: ${devResetUrl}`
        );
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account matches that email address, password reset instructions have been prepared.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request right now." },
      { status: 500 }
    );
  }
}
