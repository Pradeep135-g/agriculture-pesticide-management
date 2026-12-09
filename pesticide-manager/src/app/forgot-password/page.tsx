import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { ContextualHeader } from "@/components/navigation";

interface ForgotPasswordPageProps {
  searchParams: Promise<{
    email?: string;
    token?: string;
  }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const isResetMode = Boolean(params.email && params.token);

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl mx-auto bg-background">
      <ContextualHeader
        backHref="/login"
        backAriaLabel="Back to log in"
        title={isResetMode ? "Set new password" : "Reset password"}
        subtitle="Pesticide Manager"
      />

      <main className="flex-1 px-page-margin pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-lg">
        <section className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg text-on-background">
            {isResetMode ? "Choose a new password" : "Forgot your password?"}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            {isResetMode
              ? "Enter a new password with at least 8 characters for your account."
              : "Enter the email address for your account to receive a password reset link."}
          </p>
        </section>

        <ForgotPasswordForm
          initialEmail={params.email}
          initialToken={params.token}
        />

        <div className="mt-auto pt-gutter-sm flex items-center justify-center gap-gutter-xs">
          <span className="font-body text-body-md text-on-surface-variant">
            Remembered your password?
          </span>
          <Link
            href="/login"
            className="min-h-touch-target inline-flex items-center px-gutter-xs font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span>Log in</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
