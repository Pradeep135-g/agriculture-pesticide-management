import type { ReactNode } from "react";
import { BottomNav, type NavSection } from "./BottomNav";

interface AppShellProps {
  header?: ReactNode;
  activeNav?: NavSection;
  showNav?: boolean;
  children: ReactNode;
}

export function AppShell({
  header,
  activeNav,
  showNav = true,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {header}
      {showNav ? (
        <BottomNav activeSection={activeNav} variant="desktop" />
      ) : null}

      <main
        className={`flex-1 w-full max-w-xl md:max-w-5xl mx-auto px-page-margin md:px-gutter-xl pt-gutter-lg ${
          showNav ? "pb-24 md:pb-gutter-xl" : "pb-gutter-xl"
        } flex flex-col gap-gutter-lg`}
      >
        {children}
      </main>

      {showNav ? (
        <BottomNav activeSection={activeNav} variant="mobile" />
      ) : null}
    </div>
  );
}
