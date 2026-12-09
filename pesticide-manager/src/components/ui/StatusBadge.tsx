import { AppIcon } from "@/components/ui/AppIcon";

export type BadgeStatus = "ok" | "warning" | "blocked" | "locked" | "pro";
export type BadgeSize = "sm" | "md";

interface StatusBadgeProps {
  status: BadgeStatus;
  label?: string;
  size?: BadgeSize;
  showIcon?: boolean;
  className?: string;
}

const badgeStyles: Record<
  BadgeStatus,
  { container: string; defaultLabel: string; icon?: string }
> = {
  ok: {
    container:
      "bg-status-ok-container text-on-status-ok-container border border-status-ok",
    defaultLabel: "OK",
    icon: "check_circle",
  },
  warning: {
    container:
      "bg-status-warning-container text-on-status-warning-container border border-status-warning",
    defaultLabel: "Warning",
    icon: "warning",
  },
  blocked: {
    container:
      "bg-status-blocked-container text-on-status-blocked-container border border-status-blocked",
    defaultLabel: "Blocked",
    icon: "block",
  },
  locked: {
    container:
      "bg-surface-container text-on-surface border border-outline-variant",
    defaultLabel: "Locked",
    icon: "lock",
  },
  pro: {
    container: "bg-tint text-on-tint border border-primary",
    defaultLabel: "Pro",
  },
};

export function StatusBadge({
  status,
  label,
  size = "md",
  showIcon = true,
  className = "",
}: StatusBadgeProps) {
  const config = badgeStyles[status];
  const textClass = size === "sm" ? "text-label-sm" : "text-label-md";
  const iconSize = size === "sm" ? "sm" : "md";

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded font-label ${textClass} shrink-0 ${config.container} ${className}`.trim()}
    >
      {showIcon && config.icon ? (
        <AppIcon name={config.icon} size={iconSize} />
      ) : null}
      <span>{label ?? config.defaultLabel}</span>
    </span>
  );
}
