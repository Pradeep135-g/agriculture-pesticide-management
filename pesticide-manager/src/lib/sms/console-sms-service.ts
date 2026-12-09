import type { SendOtpParams, SmsSendResult, SmsService } from "./types";

function maskPhone(phone: string): string {
  if (phone.length <= 4) return "****";
  return `${"*".repeat(phone.length - 4)}${phone.slice(-4)}`;
}

export class ConsoleSmsService implements SmsService {
  readonly name = "console";

  async sendOtp({
    to,
    code,
    expiresInMinutes,
  }: SendOtpParams): Promise<SmsSendResult> {
    const isProduction = process.env.NODE_ENV === "production";
    if (!isProduction) {
      console.info(
        `[SMS:Console] OTP for ${maskPhone(to)}: ${code} (expires in ${expiresInMinutes} min)`
      );
    }

    return {
      success: true,
      provider: this.name,
      messageId: `console-${Date.now()}`,
      devCode: isProduction ? undefined : code,
    };
  }
}
