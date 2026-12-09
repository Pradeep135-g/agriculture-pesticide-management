import type { SendOtpParams, SmsSendResult, SmsService } from "./types";

interface WebhookSmsConfig {
  webhookUrl: string;
  apiKey?: string;
}

export class WebhookSmsService implements SmsService {
  readonly name = "webhook";
  private readonly config: WebhookSmsConfig;

  constructor(config: WebhookSmsConfig) {
    this.config = config;
  }

  async sendOtp({
    to,
    code,
    expiresInMinutes,
  }: SendOtpParams): Promise<SmsSendResult> {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (this.config.apiKey) {
        headers.Authorization = `Bearer ${this.config.apiKey}`;
      }

      const response = await fetch(this.config.webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          to,
          code,
          expiresInMinutes,
          message: `Your Pesticide Manager login code is ${code}. Valid for ${expiresInMinutes} minutes.`,
        }),
      });

      if (!response.ok) {
        return {
          success: false,
          provider: this.name,
          error: `SMS provider responded with status ${response.status}`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as {
        messageId?: string;
      };

      return {
        success: true,
        provider: this.name,
        messageId: data.messageId,
      };
    } catch (error) {
      return {
        success: false,
        provider: this.name,
        error:
          error instanceof Error
            ? error.message
            : "Failed to reach SMS provider",
      };
    }
  }
}
