import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ContextualHeader } from "@/components/navigation";
import { AppIcon, Card, StatusBadge } from "@/components/ui";
import { prisma } from "@/lib/prisma";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      labels: { orderBy: { crop: "asc" } },
    },
  }).catch(() => null);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <ContextualHeader
          backHref="/plan"
          backAriaLabel="Back to product library"
          title="Product unavailable"
          subtitle="Pesticide Manager"
        />
        <main className="w-full max-w-xl mx-auto px-page-margin py-gutter-lg">
          <Card>
            <p className="font-body text-body-md text-on-surface-variant">
              This product could not be found.
            </p>
          </Card>
        </main>
      </div>
    );
  }

  const primaryLabel = product.labels[0];
  const plannerQuery = new URLSearchParams({
    productId: product.id,
    ...(primaryLabel
      ? {
          labelId: primaryLabel.id,
          crop: primaryLabel.crop,
          rate: String(primaryLabel.recommendedRateMlPerHa),
          targetPest: primaryLabel.targetPests[0] ?? "",
        }
      : {}),
  });

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl mx-auto bg-background">
      <ContextualHeader
        backHref="/plan"
        backAriaLabel="Back to product library"
        title={product.name}
        subtitle={product.registrationNumber ?? "Sample product"}
        rightSlot={
          product.isRestricted ? (
            <StatusBadge status="warning" label="Restricted" size="sm" />
          ) : undefined
        }
      />

      <main className="flex-1 px-page-margin py-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <Card className="flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-label text-label-sm text-status-warning">
                Sample data — not for real-world use
              </p>
              <h1 className="font-headline text-headline-md text-on-surface">
                {product.name}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                {product.activeIngredient}
                {product.formulation ? ` · ${product.formulation}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-gutter-sm border-t border-outline-variant pt-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Mode of action</span>
              <p className="font-body text-body-md text-on-surface">
                {product.modeOfAction ?? "Not supplied in the sample label"}
              </p>
            </div>
            {product.officialLabelUrl ? (
              <a
                href={product.officialLabelUrl}
                target="_blank"
                rel="noreferrer"
                className="min-h-touch-target rounded border border-outline-variant px-gutter-md text-primary font-label text-label-md inline-flex items-center gap-gutter-sm"
              >
                <AppIcon name="description" size="md" />
                Official label
                <AppIcon name="open_in_new" size="sm" />
              </a>
            ) : null}
          </div>
        </Card>

        {product.labels.map((label) => (
          <Card key={label.id} className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-on-surface">
              {label.crop} label details
            </h2>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Minimum rate</span>
                <span className="font-title text-title-md tabular-nums">
                  {Number(label.minRateMlPerHa).toFixed(0)} mL/ha
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Maximum rate</span>
                <span className="font-title text-title-md tabular-nums">
                  {Number(label.maxRateMlPerHa).toFixed(0)} mL/ha
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">PHI / harvest interval</span>
                <span className="font-title text-title-md tabular-nums">{label.phiDays} days</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">REI / re-entry interval</span>
                <span className="font-title text-title-md tabular-nums">{label.reiHours} hours</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Season limit</span>
                <span className="font-title text-title-md tabular-nums">
                  {label.maxApplicationsPerSeason} applications
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Recommended rate</span>
                <span className="font-title text-title-md tabular-nums">
                  {Number(label.recommendedRateMlPerHa).toFixed(0)} mL/ha
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant">Targets / pests</span>
              <p className="font-body text-body-md text-on-surface">
                {label.targetPests.join(", ") || "Not supplied"}
              </p>
            </div>
          </Card>
        ))}

        <Card className="flex flex-col gap-gutter-md bg-status-warning-container text-on-status-warning-container">
          <h2 className="font-title text-title-md">Protective equipment</h2>
          {product.protectiveEquipment.length > 0 ? (
            <ul className="list-disc pl-gutter-xl font-body text-body-md">
              {product.protectiveEquipment.map((item) => <li key={item}>{item}</li>)}
            </ul>
          ) : (
            <p className="font-body text-body-md">No equipment information supplied.</p>
          )}
        </Card>

        <Card className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">Label & local law</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            The official product label and local law override this app. Verify the
            current registered label, crop, location, restrictions, and safety
            requirements before use.
          </p>
          <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
            Last updated: {product.updatedAt.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        </Card>

        {primaryLabel ? (
          <Link
            href={`/plan/planner?${plannerQuery.toString()}`}
            className="min-h-touch-target w-full px-gutter-lg py-gutter-md rounded bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
          >
            <AppIcon name="event_note" size="lg" />
            <span>Plan a spray</span>
          </Link>
        ) : null}
      </main>
    </div>
  );
}
