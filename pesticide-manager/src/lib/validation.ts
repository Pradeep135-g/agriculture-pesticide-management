const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function normalizePhone(input: string): string {
  const trimmed = input.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (!digits) return "";

  if (hasPlus) {
    return `+${digits}`;
  }

  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return `+91${digits.slice(1)}`;
  }

  if (digits.length >= 11 && digits.length <= 15) {
    return `+${digits}`;
  }

  return digits;
}

export function isValidPhone(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function phoneLookupVariants(input: string): string[] {
  const trimmed = input.trim();
  const normalized = normalizePhone(trimmed);
  const digits = trimmed.replace(/\D/g, "");
  const variants = new Set<string>();

  if (trimmed) variants.add(trimmed);
  if (normalized) variants.add(normalized);
  if (digits) variants.add(digits);
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    variants.add(last10);
    variants.add(`+91${last10}`);
    variants.add(`+91 ${last10.slice(0, 5)} ${last10.slice(5)}`);
  }

  return Array.from(variants);
}

export function classifyIdentifier(
  input: string
):
  | { type: "email"; normalized: string }
  | { type: "phone"; normalized: string }
  | { type: "invalid"; normalized: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { type: "invalid", normalized: "" };
  }
  if (trimmed.includes("@")) {
    return isValidEmail(trimmed)
      ? { type: "email", normalized: trimmed.toLowerCase() }
      : { type: "invalid", normalized: trimmed };
  }
  if (isValidPhone(trimmed)) {
    return { type: "phone", normalized: normalizePhone(trimmed) };
  }
  return { type: "invalid", normalized: trimmed };
}
