/**
 * Placeholder integrations for a future production release.
 * Wire these to Twilio, SendGrid, Stripe, OpenAI, etc. when ready.
 */

export type SmsPayload = {
  to: string;
  body: string;
};

export async function sendSmsNotification(
  payload: SmsPayload
): Promise<{ ok: boolean; provider: "placeholder" }> {
  void payload;
  return { ok: true, provider: "placeholder" };
}

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

export async function sendOwnerEmailAlert(
  payload: EmailPayload
): Promise<{ ok: boolean; provider: "placeholder" }> {
  void payload;
  return { ok: true, provider: "placeholder" };
}

export async function sendCustomerConfirmationEmail(
  payload: EmailPayload
): Promise<{ ok: boolean; provider: "placeholder" }> {
  void payload;
  return { ok: true, provider: "placeholder" };
}

export type OpenAIChatPayload = {
  messages: { role: "user" | "assistant" | "system"; content: string }[];
};

export async function requestOpenAIChatCompletion(
  payload: OpenAIChatPayload
): Promise<{ ok: boolean; text?: string; provider: "placeholder" }> {
  void payload;
  return { ok: false, provider: "placeholder" };
}

export type StripeChargePayload = {
  amountCents: number;
  description: string;
};

export async function createStripePaymentIntent(
  payload: StripeChargePayload
): Promise<{ ok: boolean; clientSecret?: string; provider: "placeholder" }> {
  void payload;
  return { ok: false, provider: "placeholder" };
}

export async function logTwilioWebhookEvent(
  event: Record<string, unknown>
): Promise<void> {
  void event;
}
