"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon } from "@/components/ui/AppIcon";

export type NavSection = "home" | "plan" | "records";

interface NavItem {
  key: NavSection;
  label: string;
  href: string;
  icon: string;
}

const navItems: NavItem[] = [
  { key: "home", label: "Home", href: "/dashboard", icon: "home" },
  { key: "plan", label: "Plan", href: "/plan", icon: "event_note" },
  { key: "records", label: "Records", href: "/records", icon: "receipt_long" },
];

interface BottomNavProps {
  activeSection?: NavSection;
  variant?: "auto" | "mobile" | "desktop";
}

function resolveActive(pathname: string, explicit?: NavSection): NavSection {
  if (explicit) return explicit;
  if (pathname.startsWith("/plan")) return "plan";
  if (pathname.startsWith("/records")) return "records";
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/home")) {
    return "home";
  }
  return "home";
}

export function BottomNav({
  activeSection,
  variant = "auto",
}: BottomNavProps) {
  const pathname = usePathname();
  const active = resolveActive(pathname, activeSection);

  const showDesktop = variant === "auto" || variant === "desktop";
  const showMobile = variant === "auto" || variant === "mobile";

  return (
    <>
      {showDesktop ? (
        <nav
          aria-label="Primary"
          className="hidden md:block bg-surface border-b border-outline-variant"
        >
          <div className="max-w-5xl mx-auto px-gutter-xl flex items-center gap-gutter-sm py-gutter-sm">
            {navItems.map((item) => {
              const isCurrent = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={
                    isCurrent
                      ? "min-h-touch-target px-gutter-lg py-gutter-sm rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      : "min-h-touch-target px-gutter-lg py-gutter-sm rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md inline-flex items-center gap-gutter-sm transition-colors duration-state-change hover:bg-tint hover:text-on-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  }
                >
                  <AppIcon name={item.icon} size="md" filled={isCurrent} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}

      {showMobile ? (
        <nav
          aria-label="Primary"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-outline-variant"
        >
          <div className="max-w-xl mx-auto grid grid-cols-3">
            {navItems.map((item) => {
              const isCurrent = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={
                    isCurrent
                      ? "min-h-touch-target py-gutter-sm px-gutter-sm bg-tint text-on-tint flex flex-col items-center justify-center gap-gutter-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      : "min-h-touch-target py-gutter-sm px-gutter-sm bg-surface text-on-surface-variant flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change hover:bg-tint hover:text-on-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  }
                >
                  <AppIcon name={item.icon} size="lg" filled={isCurrent} />
                  <span className="font-label text-label-md">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </>
  );
}
