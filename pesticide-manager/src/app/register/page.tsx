import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AppIcon } from "@/components/ui";

export default async function RegisterPage() {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl mx-auto bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Link
            href="/"
            aria-label="Back to landing"
            className="min-h-touch-target min-w-touch-target rounded bg-surface text-on-surface border border-outline-variant inline-flex items-center justify-center shrink-0 transition-colors duration-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <AppIcon name="arrow_back" size="lg" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-on-surface truncate">
              Create account
            </h1>
            <p className="font-body text-body-md text-on-surface-variant truncate">
              Pesticide Manager
            </p>
          </div>
        </div>
      </header>

      {/* Main Registration Form (No Bottom Navigation) */}
      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        <RegisterForm />
      </main>
    </div>
  );
}
