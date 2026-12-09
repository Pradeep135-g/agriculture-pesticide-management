import type { ReactNode } from "react";
import { AppIcon } from "@/components/ui/AppIcon";

export type BannerTone = "ok" | "warning" | "blocked" | "info" | "locked";

interface StatusBannerProps {
  tone: BannerTone;
  title?: string;
  icon?: string;
  children: ReactNode;
  className?: string;
}

const toneMap: Record<
  BannerTone,
  { container: string; defaultIcon: string; role: "status" | "alert" | "note"; iconClass?: string }
> = {
  ok: {
    container:
      "bg-status-ok-container text-on-status-ok-container border border-status-ok",
    defaultIcon: "check_circle",
    role: "status",
  },
  warning: {
    container:
      "bg-status-warning-container text-on-status-warning-container border border-status-warning",
    defaultIcon: "warning",
    role: "status",
  },
  blocked: {
    container: "bg-status-blocked text-on-status-blocked",
    defaultIcon: "block",
    role: "alert",
  },
  info: {
    container: "bg-tint text-on-tint border border-primary",
    defaultIcon: "verified_user",
    role: "note",
  },
  locked: {
    container:
      "bg-surface-container text-on-surface border border-outline-variant",
    defaultIcon: "lock",
    role: "status",
    iconClass: "text-on-surface-variant",
  },
};

export function StatusBanner({
  tone,
  title,
  icon,
  children,
  className = "",
}: StatusBannerProps) {
  const cfg = toneMap[tone];

  return (
    <div
      role={cfg.role}
      className={`rounded-md p-gutter-md flex items-start gap-gutter-sm ${cfg.container} ${className}`.trim()}
    >
      <AppIcon
        name={icon ?? cfg.defaultIcon}
        size="lg"
        className={`shrink-0 ${cfg.iconClass ?? ""}`.trim()}
      />
      <div className="flex flex-col gap-gutter-xs min-w-0">
        {title ? <span className="font-label text-label-lg">{title}</span> : null}
        <div className="font-body text-body-md text-pretty">{children}</div>
      </div>
    </div>
  );
}
