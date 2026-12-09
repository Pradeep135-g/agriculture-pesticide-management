import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type AreaUnit = "HECTARE" | "ACRE";

function hectares(areaValue: number, unit: AreaUnit): number {
  return unit === "ACRE" ? areaValue * 0.404686 : areaValue;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const crop = typeof body.crop === "string" ? body.crop.trim() : "";
    const areaUnit: AreaUnit =
      body.areaUnit === "ACRE" ? "ACRE" : "HECTARE";
    const areaValue = Number(body.areaValue);

    if (name.length < 2) {
      return NextResponse.json({ error: "Enter a field name." }, { status: 400 });
    }
    if (!crop) {
      return NextResponse.json({ error: "Select a crop." }, { status: 400 });
    }
    if (!Number.isFinite(areaValue) || areaValue <= 0) {
      return NextResponse.json({ error: "Enter a valid area greater than zero." }, { status: 400 });
    }
    if (areaValue > 100000) {
      return NextResponse.json({ error: "Area is too large." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        subscription: true,
        farms: {
          include: { fields: { select: { id: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (user.farms.length > 1) {
      return NextResponse.json({ error: "The Free plan allows 1 farm." }, { status: 403 });
    }
    if (user.subscription?.planTier === "FREE" && user.farms[0]?.fields.length >= 3) {
      return NextResponse.json(
        { error: "The Free plan allows 3 fields. Upgrade to add more fields." },
        { status: 403 }
      );
    }

    const farm = user.farms[0];
    if (!farm) {
      return NextResponse.json({ error: "Create a farm before adding fields." }, { status: 404 });
    }

    const areaHa = hectares(areaValue, areaUnit);
    const field = await prisma.field.create({
      data: {
        farmId: farm.id,
        name,
        crop,
        areaValue,
        areaUnit,
        areaHa,
        boundaryGeoJson: body.boundaryGeoJson ?? undefined,
      },
    });

    return NextResponse.json({ ok: true, field }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to add the field. Please try again." },
      { status: 500 }
    );
  }
}
