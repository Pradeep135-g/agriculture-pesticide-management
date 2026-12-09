export interface SendOtpParams {
  to: string;
  code: string;
  expiresInMinutes: number;
}

export interface SmsSendResult {
  success: boolean;
  provider: string;
  messageId?: string;
  /** Exposed only by local/dev console provider when NODE_ENV !== "production". */
  devCode?: string;
  error?: string;
}

export interface SmsService {
  readonly name: string;
  sendOtp(params: SendOtpParams): Promise<SmsSendResult>;
}
