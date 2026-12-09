import Link from "next/link";
import type { ReactNode } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { Button } from "@/components/ui/Button";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  licenseCode?: string;
  onSyncClick?: () => void;
  syncAriaLabel?: string;
  children?: ReactNode;
}

export function AppHeader({
  title,
  subtitle = "Pesticide Manager",
  licenseCode,
  onSyncClick,
  syncAriaLabel = "Sync offline records",
  children,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin md:px-gutter-xl py-gutter-md">
      <div className="max-w-xl md:max-w-5xl mx-auto flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div
              className="w-10 h-10 rounded-md bg-tint text-on-tint flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <AppIcon name="eco" size="lg" filled />
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-on-surface truncate">
                {title}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant truncate">
                {subtitle}
                {licenseCode ? (
                  <>
                    {" "}
                    · <span className="font-mono text-mono-sm">{licenseCode}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <Button
            variant="icon"
            aria-label={syncAriaLabel}
            onClick={onSyncClick}
          >
            <AppIcon name="cloud_done" size="lg" className="text-primary" />
          </Button>
        </div>

        {children}
      </div>
    </header>
  );
}

interface ContextualHeaderProps {
  backHref: string;
  backAriaLabel: string;
  title: string;
  subtitle?: string;
  monoTitle?: boolean;
  rightSlot?: ReactNode;
}

export function ContextualHeader({
  backHref,
  backAriaLabel,
  title,
  subtitle,
  monoTitle = false,
  rightSlot,
}: ContextualHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin md:px-gutter-xl py-gutter-md">
      <div className="max-w-xl md:max-w-5xl mx-auto flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Link
            href={backHref}
            aria-label={backAriaLabel}
            className="min-h-touch-target min-w-touch-target rounded bg-surface text-on-surface border border-outline-variant inline-flex items-center justify-center shrink-0 transition-colors duration-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <AppIcon name="arrow_back" size="lg" />
          </Link>
          <div className="min-w-0">
            <h1
              className={`font-headline text-headline-md text-on-surface truncate ${
                monoTitle ? "font-mono" : ""
              }`.trim()}
            >
              {title}
            </h1>
            {subtitle ? (
              <p className="font-body text-body-md text-on-surface-variant truncate tabular-nums">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
    </header>
  );
}
