import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { classifyIdentifier, phoneLookupVariants } from "@/lib/validation";

const VALID_ROLES = new Set(["FARMER", "APPLICATOR", "ADVISOR"]);
const VALID_LANGUAGES = new Set(["en", "hi", "mr", "ta"]);

interface RegisterBody {
  name?: string;
  identifier?: string;
  password?: string;
  role?: string;
  country?: string;
  state?: string;
  farmName?: string;
  crops?: string[];
  preferredLanguage?: string;
  termsAccepted?: boolean;
  locationConsent?: boolean;
  notificationConsent?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as RegisterBody | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid registration payload." },
        { status: 400 }
      );
    }

    const name = body.name?.trim() ?? "";
    const identifier = body.identifier?.trim() ?? "";
    const password = body.password ?? "";
    const role = VALID_ROLES.has(body.role ?? "")
      ? (body.role as "FARMER" | "APPLICATOR" | "ADVISOR")
      : "FARMER";
    const country = body.country?.trim() || "IN";
    const state = body.state?.trim() || null;
    const farmName = body.farmName?.trim() ?? "";
    const crops = Array.isArray(body.crops)
      ? body.crops
          .map((c) => (typeof c === "string" ? c.trim() : ""))
          .filter(Boolean)
      : [];
    const preferredLanguage = VALID_LANGUAGES.has(body.preferredLanguage ?? "")
      ? (body.preferredLanguage as string)
      : "en";
    const termsAccepted = body.termsAccepted === true;
    const locationConsent = body.locationConsent === true;
    const notificationConsent = body.notificationConsent === true;
    const latitude =
      typeof body.latitude === "number" && Number.isFinite(body.latitude)
        ? body.latitude
        : null;
    const longitude =
      typeof body.longitude === "number" && Number.isFinite(body.longitude)
        ? body.longitude
        : null;

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }

    const classified = classifyIdentifier(identifier);
    if (classified.type === "invalid") {
      return NextResponse.json(
        { error: "Enter a valid email address or 10-digit phone number." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (farmName.length < 2) {
      return NextResponse.json(
        { error: "Enter your farm name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!termsAccepted) {
      return NextResponse.json(
        {
          error:
            "You must agree to the Terms of Service and Privacy Policy to create an account.",
        },
        { status: 400 }
      );
    }

    let existingUser;
    try {
      existingUser =
        classified.type === "email"
          ? await prisma.user.findFirst({
              where: {
                email: {
                  equals: classified.normalized,
                  mode: "insensitive",
                },
              },
              select: { id: true },
            })
          : await prisma.user.findFirst({
              where: {
                phone: {
                  in: phoneLookupVariants(identifier),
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

    if (existingUser) {
      return NextResponse.json(
        {
          error:
            "An account with this email or phone already exists. Please log in instead.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email: classified.type === "email" ? classified.normalized : null,
          phone: classified.type === "phone" ? classified.normalized : null,
          passwordHash,
          role,
          country,
          state,
          preferredLanguage,
          cropsGrown: crops,
          locationConsent,
          notificationConsent,
        },
        select: { id: true },
      });

      const farm = await tx.farm.create({
        data: {
          userId: user.id,
          name: farmName,
          country,
          state,
          crops,
          latitude,
          longitude,
        },
        select: { id: true },
      });

      await tx.subscription.create({
        data: {
          userId: user.id,
          planTier: "FREE",
          status: "ACTIVE",
        },
      });

      return { userId: user.id, farmId: farm.id };
    });

    return NextResponse.json(
      {
        ok: true,
        userId: created.userId,
        farmId: created.farmId,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create your account right now. Please try again." },
      { status: 500 }
    );
  }
}
