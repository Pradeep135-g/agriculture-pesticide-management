import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const fieldId = String(body.fieldId ?? "");
    const farmId = String(body.farmId ?? "");
    const productId = String(body.productId ?? "");
    const labelId = body.labelId ? String(body.labelId) : null;
    const crop = String(body.crop ?? "").trim();
    const targetPest = String(body.targetPest ?? "").trim();
    const areaHa = Number(body.areaHa);
    const tankSizeL = Number(body.tankSizeL);
    const rateMlPerHa = Number(body.rateMlPerHa);
    const waterVolLPerHa = Number(body.waterVolLPerHa);
    const sprayDate = new Date(String(body.sprayDate));
    const harvestDate = body.harvestDate ? new Date(String(body.harvestDate)) : null;

    if (!fieldId || !farmId || !productId || !crop || !targetPest) {
      return NextResponse.json({ error: "Field, crop, pest, and product are required." }, { status: 400 });
    }
    if (![areaHa, tankSizeL, rateMlPerHa, waterVolLPerHa].every((value) => Number.isFinite(value) && value > 0)) {
      return NextResponse.json({ error: "Area, tank size, product rate, and water volume must be greater than zero." }, { status: 400 });
    }
    if (Number.isNaN(sprayDate.getTime())) {
      return NextResponse.json({ error: "Select a valid spray date." }, { status: 400 });
    }
    if (harvestDate && Number.isNaN(harvestDate.getTime())) {
      return NextResponse.json({ error: "Select a valid harvest date." }, { status: 400 });
    }
    if (harvestDate && harvestDate < sprayDate) {
      return NextResponse.json({ error: "Harvest date must be on or after the spray date." }, { status: 400 });
    }

    const ownedField = await prisma.field.findFirst({
      where: { id: fieldId, farm: { id: farmId, userId: session.user.id } },
      select: { id: true, crop: true, areaHa: true },
    });
    if (!ownedField) {
      return NextResponse.json({ error: "Selected field is not available to this account." }, { status: 404 });
    }

    const label = labelId
      ? await prisma.label.findFirst({
          where: { id: labelId, productId },
        })
      : await prisma.label.findFirst({
          where: { productId, crop },
          orderBy: { updatedAt: "desc" },
        });
    if (!label) {
      return NextResponse.json({ error: "No matching label is available for this crop and product." }, { status: 404 });
    }

    if (crop !== ownedField.crop) {
      return NextResponse.json({ error: "Selected crop must match the field crop." }, { status: 400 });
    }

    const outsideRange =
      rateMlPerHa < Number(label.minRateMlPerHa) ||
      rateMlPerHa > Number(label.maxRateMlPerHa);
    const totalMixL = areaHa * waterVolLPerHa;
    const numberOfTanks = Math.ceil(totalMixL / tankSizeL - 1e-9);
    const totalProductMl = areaHa * rateMlPerHa;
    const productPerTankMl = totalProductMl / numberOfTanks;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Selected product not found." }, { status: 404 });
    }

    const plan = await prisma.plan.create({
      data: {
        userId: session.user.id,
        farmId,
        fieldId,
        productId,
        labelId: label.id,
        crop,
        targetPest,
        unitSystem: body.unitSystem === "IMPERIAL" ? "IMPERIAL" : "METRIC",
        areaHa,
        tankSizeL,
        rateMlPerHa,
        waterVolLPerHa,
        productPerTankMl,
        numberOfTanks,
        totalMixL,
        totalProductMl,
        estimatedCostInr:
          product.costPerLiterInr
            ? (totalProductMl / 1000) * Number(product.costPerLiterInr)
            : null,
        sprayDate,
        harvestDate,
        complianceStatus: outsideRange ? "WARNING" : "OK",
        complianceChecks: {
          labelRateRange: outsideRange ? "OUTSIDE_RANGE" : "WITHIN_RANGE",
          labelMinimumMlPerHa: Number(label.minRateMlPerHa),
          labelMaximumMlPerHa: Number(label.maxRateMlPerHa),
          labelNotice:
            "The official label and local law override this app.",
        },
        status: "SAVED",
      },
    });

    return NextResponse.json({ ok: true, planId: plan.id, outsideRange }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save the spray plan. Please try again." },
      { status: 500 }
    );
  }
}
