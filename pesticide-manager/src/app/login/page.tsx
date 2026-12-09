import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { AppIcon } from "@/components/ui";

interface LoginPageProps {
  searchParams: Promise<{
    error?: string;
    reset?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  if (session?.user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const isGoogleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl mx-auto bg-background">
      {/* Top Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Link
            href="/"
            aria-label="Back to landing"
            className="min-h-touch-target min-w-touch-target rounded bg-surface text-on-surface border border-outline-variant inline-flex items-center justify-center shrink-0 transition-colors duration-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <AppIcon name="arrow_back" size="lg" />
          </Link>
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div
              className="w-10 h-10 rounded-md bg-tint text-on-tint flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <AppIcon name="eco" size="lg" filled />
            </div>
            <span className="font-headline text-title-md text-on-background truncate">
              Pesticide Manager
            </span>
          </div>
        </div>
      </header>

      {/* Main Auth Content (No Bottom Navigation) */}
      <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-xl flex flex-col gap-gutter-lg">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-background">
            Log in
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Access your farm plots, spray plans, and legal records.
          </p>
        </section>

        <LoginForm
          isGoogleEnabled={isGoogleEnabled}
          initialError={params.error}
          passwordResetSuccess={params.reset === "success"}
        />

        {/* Link to Create Account */}
        <div className="mt-auto pt-gutter-sm flex items-center justify-center gap-gutter-xs">
          <span className="font-body text-body-md text-on-surface-variant">
            New to Pesticide Manager?
          </span>
          <Link
            href="/register"
            className="min-h-touch-target inline-flex items-center px-gutter-xs font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span>Create account</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
