import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { AppHeader, AppShell } from "@/components/navigation";
import {
  AppIcon,
  Button,
  Card,
  StatusBadge,
} from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { getMockWeather } from "@/lib/weather/mock-weather-service";
import Link from "next/link";

interface DashboardProps {
  searchParams: Promise<{ farm?: string }>;
}

function countdown(target: Date | null) {
  if (!target) return "Clear";
  const ms = target.getTime() - Date.now();
  if (ms <= 0) return "Clear";
  const hours = Math.ceil(ms / (1000 * 60 * 60));
  if (hours < 48) return `${hours}h left`;
  return `${Math.ceil(hours / 24)} days`;
}

function harvestCountdown(target: Date | null) {
  if (!target) return "Not set";
  const ms = target.getTime() - Date.now();
  if (ms <= 0) return "Ready";
  const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
  return `${days} ${days === 1 ? "day" : "days"} left`;
}

export default async function DashboardPage({ searchParams }: DashboardProps) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const params = await searchParams;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      subscription: true,
      farms: {
        orderBy: { createdAt: "asc" },
        include: {
          fields: { orderBy: { createdAt: "asc" } },
          applications: {
            orderBy: { appliedAt: "desc" },
            take: 5,
            include: { field: true, product: true },
          },
          alerts: {
            where: { resolvedAt: null },
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      },
    },
  }).catch(() => null);

  const farms = user?.farms ?? [];
  const selectedFarm =
    params.farm && params.farm !== "all"
      ? farms.find((farm) => farm.id === params.farm) ?? farms[0]
      : params.farm === "all"
        ? null
        : farms[0];

  const selectedFields = selectedFarm
    ? selectedFarm.fields
    : farms.flatMap((farm) => farm.fields);
  const selectedApplications = selectedFarm
    ? selectedFarm.applications
    : farms.flatMap((farm) => farm.applications).sort((a, b) =>
        b.appliedAt.getTime() - a.appliedAt.getTime()
      );
  const selectedAlerts = selectedFarm
    ? selectedFarm.alerts
    : farms.flatMap((farm) => farm.alerts);

  const totalArea = selectedFields.reduce(
    (sum, field) => sum + Number(field.areaHa),
    0
  );
  const weather = getMockWeather(
    selectedFarm?.latitude ? Number(selectedFarm.latitude) : null
  );
  const firstName =
    session.user.name?.trim().split(/\s+/)[0] ?? "User";

  const licenseAlert =
    user?.licenseExpiresAt &&
    user.licenseExpiresAt.getTime() > Date.now()
      ? user.licenseExpiresAt
      : null;

  return (
    <AppShell
      activeNav="home"
      header={
        <AppHeader
          title={`Good morning, ${firstName}`}
          subtitle="Pesticide Manager"
          licenseCode={user?.licenseNumber ?? undefined}
        >
          {farms.length > 0 ? (
            <form action="/dashboard" method="get">
              <label htmlFor="farm-selector" className="sr-only">Select farm</label>
              <select
                id="farm-selector"
                name="farm"
                defaultValue={selectedFarm?.id ?? "all"}
                onChange={(event) => event.currentTarget.form?.submit()}
                className="min-h-touch-target w-full px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface border border-outline-variant font-label text-label-md focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {farms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    {farm.name} ({Number(farm.totalAreaHa).toFixed(1)} ha · {farm.fields.length} fields)
                  </option>
                ))}
                {farms.length > 1 ? (
                  <option value="all">
                    All farms ({farms.reduce((sum, farm) => sum + Number(farm.totalAreaHa), 0).toFixed(1)} ha)
                  </option>
                ) : null}
              </select>
            </form>
          ) : null}
        </AppHeader>
      }
    >
      <section aria-labelledby="spray-window-heading">
        <Card className="flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 id="spray-window-heading" className="font-title text-title-md text-on-surface">
                Today&apos;s Spray Window
              </h2>
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                Updated {weather.updatedAt}
              </p>
            </div>
            <StatusBadge status={weather.status === "OK" ? "ok" : weather.status === "WARNING" ? "warning" : "blocked"} />
          </header>

          <div className="grid grid-cols-3 gap-gutter-sm bg-surface-container rounded p-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Wind</span>
              <span className="font-title text-title-md text-on-surface tabular-nums">{weather.windKmh} km/h</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Rain</span>
              <span className="font-title text-title-md text-on-surface tabular-nums">{weather.rainChancePct}% (6h)</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Temp</span>
              <span className="font-title text-title-md text-on-surface tabular-nums">{weather.temperatureC} °C</span>
            </div>
          </div>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">{weather.hint}</p>
        </Card>
      </section>

      <section aria-label="Quick actions" className="flex flex-col gap-gutter-sm">
        <Link href="/records" className="min-h-touch-target w-full px-gutter-md py-gutter-md rounded bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm hover:bg-status-ok">
          <AppIcon name="add_circle" size="lg" />
          <span>Log application</span>
        </Link>
        <div className="grid grid-cols-2 gap-gutter-sm">
          <Link href="/plan" className="min-h-touch-target px-gutter-md py-gutter-sm rounded bg-surface text-primary border border-outline-variant font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:bg-tint">
            <AppIcon name="event_note" size="md" />
            <span>New spray plan</span>
          </Link>
          <Link href="/plan" className="min-h-touch-target px-gutter-md py-gutter-sm rounded bg-surface text-primary border border-outline-variant font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:bg-tint">
            <AppIcon name="search" size="md" />
            <span>Search product</span>
          </Link>
        </div>
      </section>

      <section aria-labelledby="field-status-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="field-status-heading" className="font-headline text-headline-md text-on-background">Fields</h2>
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            {selectedFields.length} {selectedFields.length === 1 ? "plot" : "plots"} · {totalArea.toFixed(1)} ha
          </span>
        </div>
        {selectedFields.length === 0 ? (
          <Card className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">No fields have been added yet.</p>
            <Link href="/farm-setup" className="min-h-touch-target px-gutter-lg py-gutter-md rounded bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center">
              Add first field
            </Link>
          </Card>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {selectedFields.map((field) => {
              const status =
                field.status === "WARNING" ? "warning" :
                field.status === "BLOCKED" ? "blocked" : "ok";
              return (
                <Link
                  key={field.id}
                  href="/plan"
                  className="min-h-touch-target bg-surface text-on-surface border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm transition-colors hover:bg-tint"
                >
                  <div className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-title text-title-md text-on-surface tabular-nums">
                        {field.name} · {Number(field.areaHa).toFixed(1)} ha
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {field.crop} · {field.statusReason ?? "Weather and intervals clear"}
                      </p>
                    </div>
                    <StatusBadge status={status} />
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant font-label text-label-sm text-on-surface-variant tabular-nums">
                    <span>Re-entry: {countdown(field.reiClearAt)}</span>
                    <span>Harvest: {harvestCountdown(field.nextHarvestDate)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="alerts-heading" className="flex flex-col gap-gutter-md">
        <h2 id="alerts-heading" className="font-headline text-headline-md text-on-background">Alerts</h2>
        <div className="flex flex-col gap-gutter-sm">
          {licenseAlert ? (
            <Card className="p-gutter-lg flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <div className="flex items-center gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">License expiry</h3>
                  {user?.subscription?.planTier === "PRO" ? <StatusBadge status="pro" /> : null}
                </div>
                <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {user?.licenseNumber ? `${user.licenseNumber} expires` : "Applicator license expires"}{" "}
                  {harvestCountdown(licenseAlert)} ({licenseAlert.toLocaleDateString("en-IN")})
                </p>
              </div>
              <StatusBadge status="warning" />
            </Card>
          ) : null}

          {selectedAlerts.map((alert) => (
            <Card key={alert.id} className="p-gutter-lg flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <h3 className="font-title text-title-md text-on-surface">{alert.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{alert.message}</p>
              </div>
              <StatusBadge
                status={alert.severity === "BLOCKED" ? "blocked" : alert.severity === "WARNING" ? "warning" : "ok"}
              />
            </Card>
          ))}

          {!licenseAlert && selectedAlerts.length === 0 ? (
            <Card className="p-gutter-lg">
              <p className="font-body text-body-md text-on-surface-variant">No active alerts.</p>
            </Card>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="recent-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="recent-heading" className="font-headline text-headline-md text-on-background">Recent applications</h2>
          <Link href="/records" className="min-h-touch-target inline-flex items-center px-gutter-xs font-label text-label-md text-primary">
            View all
          </Link>
        </div>
        <Card className="flex flex-col gap-gutter-md p-gutter-lg">
          {selectedApplications.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant">No applications recorded yet.</p>
          ) : (
            selectedApplications.slice(0, 5).map((application, index) => (
              <div key={application.id}>
                {index > 0 ? <div className="border-t border-outline-variant mb-gutter-md" /> : null}
                <div className="flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <h3 className="font-title text-title-md text-on-surface">{application.field.name}</h3>
                    <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                      {application.product.name} · {application.appliedAt.toLocaleDateString("en-IN")} · {Number(application.rateMlPerHa).toFixed(0)} mL/ha
                    </p>
                  </div>
                  <span className="font-title text-title-md text-on-surface tabular-nums shrink-0">
                    Rs {Number(application.costInr ?? 0).toFixed(0)}
                  </span>
                </div>
              </div>
            ))
          )}
        </Card>
      </section>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
        className="md:hidden"
      >
        <Button type="submit" variant="secondary-neutral" size="md">
          <span>Sign out</span>
        </Button>
      </form>
    </AppShell>
  );
}
