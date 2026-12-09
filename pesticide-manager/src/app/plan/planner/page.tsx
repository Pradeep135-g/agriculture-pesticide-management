import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppHeader, AppShell } from "@/components/navigation";
import { prisma } from "@/lib/prisma";
import { SprayPlannerForm } from "@/components/planner/SprayPlannerForm";

interface PlannerPageProps {
  searchParams: Promise<{
    productId?: string;
    labelId?: string;
    crop?: string;
    rate?: string;
    targetPest?: string;
  }>;
}

export default async function PlannerPage({ searchParams }: PlannerPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const params = await searchParams;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      farms: {
        orderBy: { createdAt: "asc" },
        include: { fields: { orderBy: { createdAt: "asc" } } },
      },
    },
  }).catch(() => null);

  const farm = user?.farms[0];
  const fields = (farm?.fields ?? []).map((field) => ({
    id: field.id,
    name: field.name,
    crop: field.crop,
    areaHa: Number(field.areaHa),
  }));
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    include: {
      labels: { orderBy: { crop: "asc" } },
    },
  }).catch(() => []);

  const productOptions = products.map((product) => ({
    id: product.id,
    name: product.name,
    activeIngredient: product.activeIngredient,
    labels: product.labels.map((label) => ({
      id: label.id,
      crop: label.crop,
      targetPests: label.targetPests,
      minRateMlPerHa: Number(label.minRateMlPerHa),
      maxRateMlPerHa: Number(label.maxRateMlPerHa),
      recommendedRateMlPerHa: Number(label.recommendedRateMlPerHa),
      waterVolumeLPerHa: Number(label.waterVolumeLPerHa),
    })),
  }));

  return (
    <AppShell
      activeNav="plan"
      header={<AppHeader title="Plan" subtitle={farm?.name ?? "Pesticide Manager"} />}
    >
      <div role="tablist" aria-label="Plan sections" className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant">
        <a href="/plan" role="tab" aria-selected="false" className="min-h-touch-target rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs">
          <span className="material-symbols-outlined text-title-md">menu_book</span>
          <span>Library</span>
        </a>
        <button type="button" role="tab" aria-selected="true" className="min-h-touch-target rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs">
          <span className="material-symbols-outlined text-title-md">calendar_month</span>
          <span>Planner</span>
        </button>
      </div>

      {farm ? (
        <SprayPlannerForm
          farmId={farm.id}
          fields={fields}
          products={productOptions}
          prefill={params}
        />
      ) : (
        <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg">
          <p className="font-body text-body-md text-on-surface-variant">
            Add a farm and at least one field before creating a spray plan.
          </p>
        </div>
      )}
    </AppShell>
  );
}
