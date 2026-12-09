import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ContextualHeader } from "@/components/navigation";
import { prisma } from "@/lib/prisma";
import { FarmSetupForm, type FieldSummary } from "@/components/farm/FarmSetupForm";

export default async function FarmSetupPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  let farmName = "Your Farm";
  let latitude: number | null = null;
  let longitude: number | null = null;
  let initialFields: FieldSummary[] = [];
  let freePlan = true;
  try {
    const farm = await prisma.farm.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        name: true,
        latitude: true,
        longitude: true,
        fields: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            name: true,
            crop: true,
            areaValue: true,
            areaUnit: true,
            areaHa: true,
            boundaryGeoJson: true,
          },
        },
      },
    });
    if (farm?.name) {
      farmName = farm.name;
    }
    latitude = farm?.latitude ? Number(farm.latitude) : null;
    longitude = farm?.longitude ? Number(farm.longitude) : null;
    initialFields = (farm?.fields ?? []).map((field) => ({
      id: field.id,
      name: field.name,
      crop: field.crop,
      areaValue: Number(field.areaValue),
      areaUnit: field.areaUnit,
      areaHa: Number(field.areaHa),
      boundaryGeoJson:
        typeof field.boundaryGeoJson === "object" &&
        field.boundaryGeoJson !== null
          ? (field.boundaryGeoJson as unknown as FieldSummary["boundaryGeoJson"])
          : null,
    }));

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
      select: { planTier: true },
    });
    freePlan = subscription?.planTier !== "PRO";
  } catch {
    // Fallback if database is not connected yet
  }

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl mx-auto bg-background">
      <ContextualHeader
        backHref="/register"
        backAriaLabel="Back to create account"
        title="Add your first field"
        subtitle={`Step 2 of 2 · ${farmName}`}
      />

      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        <FarmSetupForm
          latitude={latitude}
          longitude={longitude}
          initialFields={initialFields}
          freePlan={freePlan}
        />
      </main>
    </div>
  );
}
