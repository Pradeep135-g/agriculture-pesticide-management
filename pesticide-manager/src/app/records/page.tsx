import { AppHeader, AppShell } from "@/components/navigation";
import { Card } from "@/components/ui";

export default function RecordsPage() {
  return (
    <AppShell
      activeNav="records"
      header={<AppHeader title="Records" subtitle="Pesticide Manager" />}
    >
      <Card>
        <h2 className="font-title text-title-md text-on-surface">Records</h2>
        <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">
          Screen foundation ready.
        </p>
      </Card>
    </AppShell>
  );
}
