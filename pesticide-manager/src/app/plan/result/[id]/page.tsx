import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ContextualHeader } from "@/components/navigation";
import { AppIcon, Card, LinkButton, StatusBadge } from "@/components/ui";
import { prisma } from "@/lib/prisma";

interface ResultPageProps {
  params: Promise<{ id: string }>;
}

export default async function PlannerResultPage({ params }: ResultPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const plan = await prisma.plan.findFirst({
    where: { id, userId: session.user.id },
    include: { field: true, product: true, farm: true },
  }).catch(() => null);

  if (!plan) redirect("/plan/planner");

  const outsideRange =
    plan.complianceStatus === "WARNING";

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl mx-auto bg-background">
      <ContextualHeader
        backHref="/plan/planner"
        backAriaLabel="Back to planner"
        title="Spray result"
        subtitle={`${plan.farm.name} · ${plan.field.name}`}
        monoTitle
      />

      <main className="flex-1 px-page-margin py-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <Card className="flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-md text-on-surface">Compliance checks</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                {plan.product.name} · {plan.crop}
              </p>
            </div>
            <StatusBadge
              status={outsideRange ? "warning" : "ok"}
              label={outsideRange ? "Warning" : "OK"}
            />
          </div>

          {outsideRange ? (
            <div className="bg-status-warning-container text-on-status-warning-container border border-status-warning rounded-md p-gutter-md flex items-start gap-gutter-sm">
              <AppIcon name="warning" size="lg" className="shrink-0" />
              <p className="font-body text-body-md">
                The product rate is outside the configured label range. Verify the official label and local law before proceeding.
              </p>
            </div>
          ) : null}
        </Card>

        <Card className="grid grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Product rate</span>
            <span className="font-title text-title-md tabular-nums">
              {Number(plan.rateMlPerHa).toFixed(0)} mL/ha
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Total product</span>
            <span className="font-title text-title-md tabular-nums">
              {Number(plan.totalProductMl).toFixed(0)} mL
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Water volume</span>
            <span className="font-title text-title-md tabular-nums">
              {Number(plan.totalMixL).toFixed(0)} L
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Tank mixes</span>
            <span className="font-title text-title-md tabular-nums">
              {Number(plan.numberOfTanks).toFixed(0)}
            </span>
          </div>
        </Card>

        <Card className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">Schedule</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Spray: {plan.sprayDate.toLocaleDateString("en-IN")}
          </p>
          {plan.harvestDate ? (
            <p className="font-body text-body-md text-on-surface-variant">
              Harvest: {plan.harvestDate.toLocaleDateString("en-IN")}
            </p>
          ) : null}
        </Card>

        <LinkButton href="/plan/planner" variant="primary" size="lg">
          <span>Back to planner</span>
        </LinkButton>
      </main>
    </div>
  );
}
