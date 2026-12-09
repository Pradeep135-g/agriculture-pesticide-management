import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type AreaUnit = "HECTARE" | "ACRE";

function hectares(areaValue: number, unit: AreaUnit): number {
  return unit === "ACRE" ? areaValue * 0.404686 : areaValue;
}

async function ownedField(fieldId: string, userId: string) {
  return prisma.field.findFirst({
    where: { id: fieldId, farm: { userId } },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await ownedField(id, session.user.id);
  if (!existing) {
    return NextResponse.json({ error: "Field not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : existing.name;
    const crop = typeof body.crop === "string" ? body.crop.trim() : existing.crop;
    const areaUnit: AreaUnit =
      body.areaUnit === "ACRE" ? "ACRE" : body.areaUnit === "HECTARE" ? "HECTARE" : existing.areaUnit;
    const areaValue =
      body.areaValue === undefined ? Number(existing.areaValue) : Number(body.areaValue);

    if (name.length < 2 || !crop || !Number.isFinite(areaValue) || areaValue <= 0) {
      return NextResponse.json({ error: "Enter a valid name, crop, and area." }, { status: 400 });
    }

    const field = await prisma.field.update({
      where: { id },
      data: {
        name,
        crop,
        areaValue,
        areaUnit,
        areaHa: hectares(areaValue, areaUnit),
        boundaryGeoJson:
          body.boundaryGeoJson === undefined
            ? undefined
            : body.boundaryGeoJson,
      },
    });

    return NextResponse.json({ ok: true, field });
  } catch {
    return NextResponse.json({ error: "Unable to update the field." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await ownedField(id, session.user.id);
  if (!existing) {
    return NextResponse.json({ error: "Field not found." }, { status: 404 });
  }

  await prisma.field.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
