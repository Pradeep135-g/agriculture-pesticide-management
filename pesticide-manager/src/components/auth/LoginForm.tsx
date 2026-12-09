"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState, type FormEvent } from "react";
import { AppIcon, Button, Card, StatusBanner, TextField } from "@/components/ui";
import { classifyIdentifier, isValidPhone } from "@/lib/validation";

type SignInMethod = "password" | "otp";

interface LoginFormProps {
  isGoogleEnabled: boolean;
  initialError?: string;
  passwordResetSuccess?: boolean;
}

const authErrorMessages: Record<string, string> = {
  CredentialsSignin: "Incorrect email/phone, password, or OTP code.",
  OAuthSignin: "Could not start Google sign-in. Please try again.",
  OAuthCallback: "Google sign-in could not be completed. Please try again.",
  OAuthAccountNotLinked:
    "An account with this email already exists. Sign in with your password first.",
  AccessDenied: "Sign-in access was denied.",
  Configuration: "Authentication is not configured properly on the server.",
  Default: "Unable to sign in. Please check your details and try again.",
};

export function LoginForm({
  isGoogleEnabled,
  initialError,
  passwordResetSuccess = false,
}: LoginFormProps) {
  const router = useRouter();
  const [method, setMethod] = useState<SignInMethod>("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [identifierError, setIdentifierError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [otpError, setOtpError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>(
    initialError
      ? authErrorMessages[initialError] ?? authErrorMessages.Default
      : undefined
  );
  const [formNotice, setFormNotice] = useState<string | undefined>(
    passwordResetSuccess
      ? "Your password has been updated. Log in with your new password."
      : undefined
  );
  const [devOtpPreview, setDevOtpPreview] = useState<string | undefined>();

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown]);

  function handleMethodChange(nextMethod: SignInMethod) {
    setMethod(nextMethod);
    setFormError(undefined);
    setPasswordError(undefined);
    setOtpError(undefined);
  }

  function validateIdentifier(requirePhone = false): boolean {
    const trimmed = identifier.trim();
    if (!trimmed) {
      setIdentifierError(
        requirePhone
          ? "Enter your phone number to receive an OTP."
          : "Enter your email address or phone number."
      );
      return false;
    }

    if (requirePhone) {
      if (trimmed.includes("@") || !isValidPhone(trimmed)) {
        setIdentifierError(
          "Enter a valid phone number (e.g. +91 98765 43210) for SMS OTP."
        );
        return false;
      }
      setIdentifierError(undefined);
      return true;
    }

    const classified = classifyIdentifier(trimmed);
    if (classified.type === "invalid") {
      setIdentifierError(
        "Enter a valid email (name@farm.in) or 10-digit phone number."
      );
      return false;
    }

    setIdentifierError(undefined);
    return true;
  }

  async function handleSendOtp() {
    setFormError(undefined);
    setFormNotice(undefined);
    setOtpError(undefined);
    setDevOtpPreview(undefined);

    if (!validateIdentifier(true)) {
      return;
    }

    setIsSendingOtp(true);
    try {
      const response = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        devCode?: string;
      };

      if (!response.ok) {
        if (typeof data.retryAfterSeconds === "number") {
          setOtpCooldown(data.retryAfterSeconds);
        }
        setFormError(data.error ?? "Failed to send OTP. Please try again.");
        return;
      }

      setOtpCooldown(data.cooldownSeconds ?? 30);
      setFormNotice("A 6-digit login code has been sent to your phone.");
      if (data.devCode) {
        setDevOtpPreview(data.devCode);
      }
    } catch {
      setFormError("Network error while sending OTP. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    setFormNotice(undefined);

    if (method === "password") {
      const idOk = validateIdentifier(false);
      let pwOk = true;
      if (!password) {
        setPasswordError("Enter your password.");
        pwOk = false;
      } else if (password.length < 6) {
        setPasswordError("Password must be at least 6 characters.");
        pwOk = false;
      } else {
        setPasswordError(undefined);
      }

      if (!idOk || !pwOk) return;

      setIsSubmitting(true);
      try {
        const result = await signIn("credentials", {
          identifier: identifier.trim(),
          password,
          redirect: false,
          redirectTo: "/dashboard",
        });

        if (result?.error) {
          setFormError("Incorrect email/phone or password.");
          return;
        }

        router.push("/dashboard");
        router.refresh();
      } catch {
        setFormError("Unable to sign in right now. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const phoneOk = validateIdentifier(true);
    const cleanedOtp = otpCode.replace(/\D/g, "");
    let codeOk = true;
    if (!/^\d{6}$/.test(cleanedOtp)) {
      setOtpError("Enter the 6-digit verification code.");
      codeOk = false;
    } else {
      setOtpError(undefined);
    }

    if (!phoneOk || !codeOk) return;

    setIsSubmitting(true);
    try {
      const result = await signIn("phone-otp", {
        phone: identifier.trim(),
        code: cleanedOtp,
        redirect: false,
        redirectTo: "/dashboard",
      });

      if (result?.error) {
        setFormError("Invalid or expired 6-digit OTP code.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError("Unable to verify OTP right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setFormError(undefined);
    setFormNotice(undefined);

    if (!isGoogleEnabled) {
      setFormError(
        "Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable it."
      );
      return;
    }

    setIsGoogleLoading(true);
    try {
      await signIn("google", { redirectTo: "/dashboard" });
    } catch {
      setFormError("Could not start Google sign-in. Please try again.");
      setIsGoogleLoading(false);
    }
  }

  return (
    <Card variant="outlined" className="flex flex-col gap-gutter-lg">
      {formError ? (
        <StatusBanner tone="blocked" title="Sign-in error">
          {formError}
        </StatusBanner>
      ) : null}

      {formNotice ? (
        <StatusBanner tone="ok">
          <div className="flex flex-col gap-gutter-xs">
            <span>{formNotice}</span>
            {devOtpPreview ? (
              <span className="font-mono text-mono-sm">
                Dev SMS code: <strong>{devOtpPreview}</strong>
              </span>
            ) : null}
          </div>
        </StatusBanner>
      ) : null}

      <form className="flex flex-col gap-gutter-lg" onSubmit={handleSubmit} noValidate>
        {/* Email or phone */}
        <TextField
          id="login-identifier"
          label="Email or phone"
          type="text"
          autoComplete="username"
          placeholder="+91 98765 43210 or name@farm.in"
          value={identifier}
          error={identifierError}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (identifierError) setIdentifierError(undefined);
          }}
        />

        {/* Toggle Password / OTP */}
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Sign-in method
          </span>
          <div
            role="tablist"
            aria-label="Sign-in method"
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant"
          >
            <button
              id="tab-password"
              type="button"
              role="tab"
              aria-selected={method === "password"}
              aria-controls="panel-password"
              onClick={() => handleMethodChange("password")}
              className={
                method === "password"
                  ? "min-h-touch-target rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  : "min-h-touch-target rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change hover:bg-tint hover:text-on-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              }
            >
              <AppIcon name="lock" size="md" />
              <span>Password</span>
            </button>
            <button
              id="tab-otp"
              type="button"
              role="tab"
              aria-selected={method === "otp"}
              aria-controls="panel-otp"
              onClick={() => handleMethodChange("otp")}
              className={
                method === "otp"
                  ? "min-h-touch-target rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  : "min-h-touch-target rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change hover:bg-tint hover:text-on-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              }
            >
              <AppIcon name="sms" size="md" />
              <span>OTP</span>
            </button>
          </div>
        </div>

        {/* Password Panel */}
        <div
          id="panel-password"
          role="tabpanel"
          aria-labelledby="tab-password"
          hidden={method !== "password"}
          className={
            method === "password" ? "flex flex-col gap-gutter-xs" : "hidden"
          }
        >
          <TextField
            id="login-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={passwordError}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            rightSlot={
              <button
                id="toggle-password-visibility"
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
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="min-h-touch-target inline-flex items-center px-gutter-xs font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <span>Forgot password?</span>
            </Link>
          </div>
        </div>

        {/* OTP Panel */}
        <div
          id="panel-otp"
          role="tabpanel"
          aria-labelledby="tab-otp"
          hidden={method !== "otp"}
          className={method === "otp" ? "flex flex-col gap-gutter-sm" : "hidden"}
        >
          <label
            htmlFor="login-otp"
            className="font-label text-label-md text-on-surface"
          >
            One-time code (OTP)
          </label>
          <div className="flex items-center gap-gutter-sm">
            <input
              id="login-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="6-digit code"
              value={otpCode}
              aria-invalid={otpError ? "true" : undefined}
              aria-describedby={otpError ? "login-otp-error" : undefined}
              onChange={(e) => {
                setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                if (otpError) setOtpError(undefined);
              }}
              className={`min-h-touch-target flex-1 min-w-0 px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border font-mono text-body-lg tabular-nums placeholder:font-body placeholder:text-outline focus:outline-none focus:ring-2 ${
                otpError
                  ? "border-status-blocked focus:ring-status-blocked focus:border-status-blocked"
                  : "border-outline-variant focus:ring-primary focus:border-primary"
              }`}
            />
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={isSendingOtp || otpCooldown > 0}
              className="min-h-touch-target px-gutter-md py-gutter-sm rounded bg-surface text-primary border border-outline-variant font-label text-label-md shrink-0 hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>
                {isSendingOtp
                  ? "Sending..."
                  : otpCooldown > 0
                  ? `Resend (${otpCooldown}s)`
                  : "Send OTP"}
              </span>
            </button>
          </div>
          {otpError ? (
            <p
              id="login-otp-error"
              role="alert"
              className="font-label text-label-sm text-status-blocked"
            >
              {otpError}
            </p>
          ) : null}
        </div>

        {/* Primary Log in Button */}
        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
          <span>{isSubmitting ? "Logging in..." : "Log in"}</span>
        </Button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-gutter-md" aria-hidden="true">
        <div className="flex-1 border-t border-outline-variant" />
        <span className="font-label text-label-sm text-on-surface-variant">
          or
        </span>
        <div className="flex-1 border-t border-outline-variant" />
      </div>

      {/* Continue with Google */}
      <Button
        type="button"
        variant="secondary-neutral"
        size="lg"
        onClick={handleGoogleLogin}
        disabled={isGoogleLoading}
      >
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>
          {isGoogleLoading ? "Connecting..." : "Continue with Google"}
        </span>
      </Button>
    </Card>
  );
}
