import crypto from "node:crypto";

export {
  classifyIdentifier,
  isValidEmail,
  isValidPhone,
  normalizePhone,
  phoneLookupVariants,
} from "./validation";

export function hashToken(rawValue: string): string {
  return crypto.createHash("sha256").update(rawValue).digest("hex");
}

export function safeCompareHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateNumericOtp(digits = 6): string {
  const min = 10 ** (digits - 1);
  const max = 10 ** digits;
  return String(crypto.randomInt(min, max));
}
