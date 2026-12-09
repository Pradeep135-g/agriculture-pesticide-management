"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AppIcon, Button, Card, StatusBanner, TextField } from "@/components/ui";
import { isValidEmail } from "@/lib/validation";

interface ForgotPasswordFormProps {
  initialEmail?: string;
  initialToken?: string;
}

export function ForgotPasswordForm({
  initialEmail = "",
  initialToken = "",
}: ForgotPasswordFormProps) {
  const router = useRouter();
  const isResetMode = Boolean(initialEmail && initialToken);

  const [email, setEmail] = useState(initialEmail);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [formNotice, setFormNotice] = useState<string | undefined>();
  const [devResetUrl, setDevResetUrl] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRequestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    setFormNotice(undefined);
    setDevResetUrl(undefined);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError(undefined);

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        devResetUrl?: string;
      };

      if (!response.ok) {
        setFormError(
          data.error ?? "Unable to request password reset. Please try again."
        );
        return;
      }

      setFormNotice(
        data.message ??
          "If an account matches that email address, reset instructions have been prepared."
      );
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch {
      setFormError("Network error while requesting password reset.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCompleteReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    setFormNotice(undefined);

    let ok = true;
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      ok = false;
    } else {
      setPasswordError(undefined);
    }

    if (confirmPassword !== newPassword) {
      setConfirmError("Passwords do not match.");
      ok = false;
    } else {
      setConfirmError(undefined);
    }

    if (!ok) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: initialEmail,
          token: initialToken,
          password: newPassword,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setFormError(data.error ?? "Unable to reset password.");
        return;
      }

      router.push("/login?reset=success");
      router.refresh();
    } catch {
      setFormError("Network error while resetting password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card variant="outlined" className="flex flex-col gap-gutter-lg">
      {formError ? (
        <StatusBanner tone="blocked" title="Reset error">
          {formError}
        </StatusBanner>
      ) : null}

      {formNotice ? (
        <StatusBanner tone="ok">
          <div className="flex flex-col gap-gutter-xs">
            <span>{formNotice}</span>
            {devResetUrl ? (
              <Link
                href={devResetUrl}
                className="font-label text-label-md underline"
              >
                Open dev password reset link
              </Link>
            ) : null}
          </div>
        </StatusBanner>
      ) : null}

      {isResetMode ? (
        <form
          className="flex flex-col gap-gutter-lg"
          onSubmit={handleCompleteReset}
          noValidate
        >
          <TextField
            id="reset-new-password"
            label="New password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            error={passwordError}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            rightSlot={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 min-h-touch-target min-w-touch-target rounded text-on-surface-variant inline-flex items-center justify-center hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <AppIcon
                  name={showPassword ? "visibility_off" : "visibility"}
                  size="lg"
                />
              </button>
            }
          />

          <TextField
            id="reset-confirm-password"
            label="Confirm new password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            error={confirmError}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (confirmError) setConfirmError(undefined);
            }}
          />

          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <span>{isSubmitting ? "Updating..." : "Update password"}</span>
          </Button>
        </form>
      ) : (
        <form
          className="flex flex-col gap-gutter-lg"
          onSubmit={handleRequestReset}
          noValidate
        >
          <TextField
            id="forgot-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="name@farm.in"
            value={email}
            error={emailError}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(undefined);
            }}
          />

          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <span>{isSubmitting ? "Sending..." : "Send reset link"}</span>
          </Button>
        </form>
      )}
    </Card>
  );
}
