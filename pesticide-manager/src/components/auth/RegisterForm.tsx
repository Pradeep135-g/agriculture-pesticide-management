"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import {
  AppIcon,
  Button,
  Card,
  FilterChip,
  SelectField,
  StatusBanner,
  TextField,
} from "@/components/ui";
import { classifyIdentifier } from "@/lib/validation";

type RoleOption = "FARMER" | "APPLICATOR" | "ADVISOR";

const ROLE_CARDS: Array<{
  value: RoleOption;
  label: string;
  icon: string;
}> = [
  { value: "FARMER", label: "Farmer", icon: "agriculture" },
  { value: "APPLICATOR", label: "Applicator", icon: "engineering" },
  { value: "ADVISOR", label: "Advisor", icon: "assignment_ind" },
];

const CROP_OPTIONS = ["Paddy", "Tomato", "Mango", "Wheat", "Cotton"] as const;

const STATE_OPTIONS_BY_COUNTRY: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  IN: [
    { value: "MH", label: "Maharashtra" },
    { value: "PB", label: "Punjab" },
    { value: "KA", label: "Karnataka" },
    { value: "TN", label: "Tamil Nadu" },
    { value: "GJ", label: "Gujarat" },
  ],
  LK: [
    { value: "CP", label: "Central Province" },
    { value: "WP", label: "Western Province" },
    { value: "NC", label: "North Central" },
  ],
  NP: [
    { value: "BA", label: "Bagmati" },
    { value: "LU", label: "Lumbini" },
    { value: "MA", label: "Madhesh" },
  ],
  BD: [
    { value: "DH", label: "Dhaka" },
    { value: "RA", label: "Rajshahi" },
    { value: "CH", label: "Chattogram" },
  ],
};

function requestBrowserLocation(): Promise<{
  granted: boolean;
  latitude: number | null;
  longitude: number | null;
}> {
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return Promise.resolve({
      granted: false,
      latitude: null,
      longitude: null,
    });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          granted: true,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      () => {
        resolve({ granted: false, latitude: null, longitude: null });
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
    );
  });
}

async function requestBrowserNotifications(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }
  try {
    const result = await Notification.requestPermission();
    return result === "granted";
  } catch {
    return false;
  }
}

export function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [role, setRole] = useState<RoleOption>("FARMER");
  const [country, setCountry] = useState("IN");
  const [stateCode, setStateCode] = useState("MH");
  const [farmName, setFarmName] = useState("");
  const [selectedCrops, setSelectedCrops] = useState<string[]>([
    "Paddy",
    "Tomato",
  ]);
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showLegalInfo, setShowLegalInfo] = useState<"terms" | "privacy" | null>(
    null
  );

  const [nameError, setNameError] = useState<string | undefined>();
  const [contactError, setContactError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [farmError, setFarmError] = useState<string | undefined>();
  const [termsError, setTermsError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();

  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stateOptions =
    STATE_OPTIONS_BY_COUNTRY[country] ?? STATE_OPTIONS_BY_COUNTRY.IN;

  function toggleCrop(crop: string) {
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  }

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    const nextStates = STATE_OPTIONS_BY_COUNTRY[nextCountry] ?? [];
    setStateCode(nextStates[0]?.value ?? "");
  }

  function validateForm(): boolean {
    let valid = true;

    if (name.trim().length < 2) {
      setNameError("Enter your full name (at least 2 characters).");
      valid = false;
    } else {
      setNameError(undefined);
    }

    const classified = classifyIdentifier(contact);
    if (classified.type === "invalid") {
      setContactError(
        "Enter a valid email address or 10-digit phone number."
      );
      valid = false;
    } else {
      setContactError(undefined);
    }

    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    if (farmName.trim().length < 2) {
      setFarmError("Enter your farm name (at least 2 characters).");
      valid = false;
    } else {
      setFarmError(undefined);
    }

    if (!termsAccepted) {
      setTermsError(
        "You must agree to the Terms of Service and Privacy Policy."
      );
      valid = false;
    } else {
      setTermsError(undefined);
    }

    return valid;
  }

  function handleOpenPermissions(event?: FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();
    setFormError(undefined);

    if (!validateForm()) {
      return;
    }

    setIsPermissionsOpen(true);
  }

  async function submitRegistration(allowPermissions: boolean) {
    setFormError(undefined);
    setIsSubmitting(true);

    try {
      let locationConsent = false;
      let notificationConsent = false;
      let latitude: number | null = null;
      let longitude: number | null = null;

      if (allowPermissions) {
        const [geoResult, notifGranted] = await Promise.all([
          requestBrowserLocation(),
          requestBrowserNotifications(),
        ]);
        locationConsent = geoResult.granted;
        latitude = geoResult.latitude;
        longitude = geoResult.longitude;
        notificationConsent = notifGranted;
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          identifier: contact.trim(),
          password,
          role,
          country,
          state: stateCode,
          farmName: farmName.trim(),
          crops: selectedCrops,
          preferredLanguage,
          termsAccepted,
          locationConsent,
          notificationConsent,
          latitude,
          longitude,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setIsPermissionsOpen(false);
        setFormError(
          data.error ?? "Unable to create your account. Please try again."
        );
        return;
      }

      const signInResult = await signIn("credentials", {
        identifier: contact.trim(),
        password,
        redirect: false,
        redirectTo: "/farm-setup",
      });

      if (signInResult?.error) {
        router.push("/login");
        router.refresh();
        return;
      }

      router.push("/farm-setup");
      router.refresh();
    } catch {
      setIsPermissionsOpen(false);
      setFormError("Network error while creating your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form
        id="register-form"
        className="flex flex-col gap-gutter-lg"
        onSubmit={handleOpenPermissions}
        noValidate
      >
        {formError ? (
          <StatusBanner tone="blocked" title="Could not create account">
            <div className="flex flex-col gap-gutter-xs">
              <span>{formError}</span>
              {formError.includes("already exists") ? (
                <Link href="/login" className="font-label underline">
                  Go to Log in
                </Link>
              ) : null}
            </div>
          </StatusBanner>
        ) : null}

        {/* Account Details Card */}
        <Card variant="outlined" className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface">
            Your details
          </h2>

          <TextField
            id="reg-name"
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Rajesh Kulkarni"
            value={name}
            error={nameError}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError(undefined);
            }}
          />

          <TextField
            id="reg-contact"
            label="Email or phone"
            type="text"
            autoComplete="username"
            placeholder="+91 98765 43210 or name@farm.in"
            value={contact}
            error={contactError}
            onChange={(e) => {
              setContact(e.target.value);
              if (contactError) setContactError(undefined);
            }}
          />

          <TextField
            id="reg-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={password}
            error={passwordError}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            rightSlot={
              <button
                id="reg-toggle-password"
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
        </Card>

        {/* Role Selection Cards */}
        <section aria-labelledby="role-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="role-heading"
            className="font-title text-title-md text-on-background"
          >
            Your role
          </h2>
          <div
            role="radiogroup"
            aria-labelledby="role-heading"
            className="grid grid-cols-3 gap-gutter-sm"
          >
            {ROLE_CARDS.map((card) => {
              const selected = role === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRole(card.value)}
                  className={
                    selected
                      ? "min-h-touch-target bg-tint text-on-tint border border-primary rounded-md p-gutter-md flex flex-col items-center justify-center gap-gutter-xs text-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      : "min-h-touch-target bg-surface text-on-surface border border-outline-variant rounded-md p-gutter-md flex flex-col items-center justify-center gap-gutter-xs text-center transition-colors duration-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  }
                >
                  <AppIcon name={card.icon} size="lg" />
                  <span className="font-label text-label-md">{card.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Farm & Location Card */}
        <Card variant="outlined" className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface">
            Farm &amp; region
          </h2>

          <div className="grid grid-cols-2 gap-gutter-md">
            <SelectField
              id="reg-country"
              label="Country"
              value={country}
              onChange={(e) => handleCountryChange(e.target.value)}
            >
              <option value="IN">India</option>
              <option value="LK">Sri Lanka</option>
              <option value="NP">Nepal</option>
              <option value="BD">Bangladesh</option>
            </SelectField>

            <SelectField
              id="reg-state"
              label="State"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
            >
              {stateOptions.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </SelectField>
          </div>

          <TextField
            id="reg-farm"
            label="Farm name"
            type="text"
            placeholder="Green Valley Farm"
            value={farmName}
            error={farmError}
            onChange={(e) => {
              setFarmName(e.target.value);
              if (farmError) setFarmError(undefined);
            }}
          />

          {/* Crop Chips */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              Crops grown
            </span>
            <div
              className="flex flex-wrap gap-gutter-sm"
              role="group"
              aria-label="Crops grown"
            >
              {CROP_OPTIONS.map((crop) => (
                <FilterChip
                  key={crop}
                  label={crop}
                  pressed={selectedCrops.includes(crop)}
                  showCheckWhenActive
                  onToggle={() => toggleCrop(crop)}
                />
              ))}
            </div>
          </div>

          <SelectField
            id="reg-language"
            label="Preferred language"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="mr">मराठी</option>
            <option value="ta">தமிழ்</option>
          </SelectField>
        </Card>

        {/* Terms & Privacy Checkbox */}
        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="reg-terms"
            className="min-h-touch-target flex items-center gap-gutter-md px-gutter-xs cursor-pointer"
          >
            <input
              id="reg-terms"
              type="checkbox"
              checked={termsAccepted}
              aria-invalid={termsError ? "true" : undefined}
              aria-describedby={termsError ? "reg-terms-error" : undefined}
              onChange={(e) => {
                setTermsAccepted(e.target.checked);
                if (termsError && e.target.checked) setTermsError(undefined);
              }}
              className="w-6 h-6 rounded border-outline-variant text-primary focus:ring-primary shrink-0"
            />
            <span className="font-body text-body-md text-on-surface text-pretty">
              I agree to the{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowLegalInfo((prev) =>
                    prev === "terms" ? null : "terms"
                  );
                }}
                className="text-primary font-semibold underline"
              >
                Terms of Service
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowLegalInfo((prev) =>
                    prev === "privacy" ? null : "privacy"
                  );
                }}
                className="text-primary font-semibold underline"
              >
                Privacy Policy
              </button>
              .
            </span>
          </label>

          {termsError ? (
            <p
              id="reg-terms-error"
              role="alert"
              className="px-gutter-xs font-label text-label-sm text-status-blocked"
            >
              {termsError}
            </p>
          ) : null}

          {showLegalInfo ? (
            <StatusBanner
              tone="info"
              icon="verified_user"
              title={
                showLegalInfo === "terms"
                  ? "Terms of Service summary"
                  : "Privacy Policy summary"
              }
            >
              {showLegalInfo === "terms"
                ? "Registered product labels and local agricultural rules always take precedence over dosage estimates."
                : "Your farm plots, spray records, and optional location coordinates are stored solely for compliance checks and audit reports."}
            </StatusBanner>
          ) : null}
        </div>

        {/* Create Account Primary Button */}
        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
          <span>Create account</span>
        </Button>

        {/* Link to Log in */}
        <div className="pt-gutter-xs flex items-center justify-center gap-gutter-xs">
          <span className="font-body text-body-md text-on-surface-variant">
            Already have an account?
          </span>
          <Link
            href="/login"
            className="min-h-touch-target inline-flex items-center px-gutter-xs font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span>Log in</span>
          </Link>
        </div>
      </form>

      {/* Bottom Sheet: Location & Notification Permissions */}
      {isPermissionsOpen ? (
        <div
          id="permissions-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="permissions-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmitting) {
              setIsPermissionsOpen(false);
            }
          }}
          className="fixed inset-0 z-40 bg-on-background/50 flex items-end sm:items-center justify-center"
        >
          <div className="w-full max-w-xl bg-surface text-on-surface border-t sm:border border-outline-variant rounded-t-lg sm:rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2
                  id="permissions-title"
                  className="font-headline text-headline-md text-on-surface"
                >
                  Enable safety alerts
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Allow these permissions so Pesticide Manager can verify legal
                  spray conditions.
                </p>
              </div>
              <Button
                variant="icon"
                aria-label="Close permission dialog"
                disabled={isSubmitting}
                onClick={() => setIsPermissionsOpen(false)}
              >
                <AppIcon name="close" size="lg" />
              </Button>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {/* Location Permission Reason */}
              <div className="bg-surface-container rounded-md p-gutter-md flex items-start gap-gutter-md">
                <div
                  className="w-touch-target h-touch-target rounded bg-tint text-on-tint flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <AppIcon name="location_on" size="lg" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">
                    Location access
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    Checks local wind speed, rain risk, and waterway buffer
                    zones before you spray.
                  </p>
                </div>
              </div>

              {/* Notification Permission Reason */}
              <div className="bg-surface-container rounded-md p-gutter-md flex items-start gap-gutter-md">
                <div
                  className="w-touch-target h-touch-target rounded bg-tint text-on-tint flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <AppIcon name="notifications_active" size="lg" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">
                    Notifications
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    Alerts you when Pre-Harvest (PHI) or Re-Entry (REI) waiting
                    periods end.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                onClick={() => submitRegistration(true)}
              >
                <span>
                  {isSubmitting
                    ? "Creating account..."
                    : "Allow location & notifications"}
                </span>
              </Button>
              <Button
                type="button"
                variant="secondary-neutral"
                size="lg"
                disabled={isSubmitting}
                onClick={() => submitRegistration(false)}
              >
                <span>Not now</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
