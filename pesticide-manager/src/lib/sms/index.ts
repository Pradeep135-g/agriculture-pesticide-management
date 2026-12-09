import { ConsoleSmsService } from "./console-sms-service";
import type { SmsService } from "./types";
import { WebhookSmsService } from "./webhook-sms-service";

export type { SendOtpParams, SmsSendResult, SmsService } from "./types";

export function getSmsService(): SmsService {
  const provider = process.env.SMS_PROVIDER?.toLowerCase();
  const webhookUrl = process.env.SMS_WEBHOOK_URL;

  if (provider === "webhook" && webhookUrl) {
    return new WebhookSmsService({
      webhookUrl,
      apiKey: process.env.SMS_API_KEY,
    });
  }

  return new ConsoleSmsService();
}
