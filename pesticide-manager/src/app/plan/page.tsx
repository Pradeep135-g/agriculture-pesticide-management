import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppHeader, AppShell } from "@/components/navigation";
import { AppIcon } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import {
  ProductLibrary,
  type LibraryProduct,
} from "@/components/library/ProductLibrary";

export default async function PlanPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  let products: LibraryProduct[] = [];
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        farms: { orderBy: { createdAt: "asc" }, take: 1, select: { name: true } },
        productFavourites: { select: { productId: true } },
      },
    });
    const farmName = user?.farms[0]?.name ?? "Your Farm";
    const favouriteIds = new Set(
      user?.productFavourites.map((favourite) => favourite.productId) ?? []
    );
    const records = await prisma.product.findMany({
      orderBy: { name: "asc" },
      include: {
        labels: {
          orderBy: { crop: "asc" },
          select: {
            id: true,
            crop: true,
            targetPests: true,
            phiDays: true,
            reiHours: true,
            recommendedRateMlPerHa: true,
          },
        },
      },
    });

    products = records.map((product) => ({
      id: product.id,
      name: product.name,
      activeIngredient: product.activeIngredient,
      isRestricted: product.isRestricted,
      isFavourite:
        favouriteIds.has(product.id) || product.isFavouriteDefault,
      costPerLiterInr: product.costPerLiterInr
        ? Number(product.costPerLiterInr)
        : null,
      labels: product.labels.map((label) => ({
        id: label.id,
        crop: label.crop,
        targetPests: label.targetPests,
        phiDays: label.phiDays,
        reiHours: label.reiHours,
        recommendedRateMlPerHa: Number(label.recommendedRateMlPerHa),
      })),
    }));

    if (products.length === 0) {
      void farmName;
    }
  } catch {
    products = [];
  }

  return (
    <AppShell
      activeNav="plan"
      header={
        <AppHeader
          title="Plan"
          subtitle="Pesticide Manager"
        />
      }
    >
      <div role="tablist" aria-label="Plan sections" className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant">
        <button type="button" role="tab" aria-selected="true" className="min-h-touch-target rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs">
          <AppIcon name="menu_book" size="md" />
          <span>Library</span>
        </button>
        <button type="button" role="tab" aria-selected="false" disabled className="min-h-touch-target rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs disabled:opacity-60">
          <AppIcon name="calendar_month" size="md" />
          <span>Planner</span>
        </button>
      </div>
      <ProductLibrary products={products} />
    </AppShell>
  );
}
