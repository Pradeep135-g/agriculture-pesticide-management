import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { hashToken, isValidEmail, safeCompareHex } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      email?: string;
      token?: string;
      password?: string;
    } | null;

    const email = body?.email?.trim().toLowerCase() ?? "";
    const token = body?.token?.trim() ?? "";
    const password = body?.password ?? "";

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { error: "Reset token is missing or invalid." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const identifier = `reset:${email}`;
    let record;
    try {
      record = await prisma.verificationToken.findFirst({
        where: { identifier },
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

    if (!record || record.expires < new Date()) {
      if (record) {
        await prisma.verificationToken.deleteMany({ where: { identifier } });
      }
      return NextResponse.json(
        { error: "This reset link has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const expectedHash = hashToken(`reset:${email}:${token}`);
    if (!safeCompareHex(record.token, expectedHash)) {
      return NextResponse.json(
        { error: "Invalid password reset link or token." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.verificationToken.deleteMany({
        where: { identifier },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to reset password right now. Please try again." },
      { status: 500 }
    );
  }
}
