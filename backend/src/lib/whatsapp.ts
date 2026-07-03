import { logger } from "./logger";

interface SendOtpOptions {
  phone: string;
  otp: string;
}

export async function sendWhatsAppOtp({ phone, otp }: SendOtpOptions): Promise<void> {
  const mock = process.env["WHATSAPP_OTP_MOCK"] === "true" || process.env.NODE_ENV === "development";

  if (mock) {
    logger.info({ phone, otp }, "WhatsApp OTP (dev/mock)");
    return;
  }

  const authKey = process.env["MSG91_AUTH_KEY"];
  const templateId = process.env["MSG91_WHATSAPP_TEMPLATE_ID"];
  const integratedNumber = process.env["MSG91_WHATSAPP_NUMBER"];

  if (!authKey || !templateId || !integratedNumber) {
    throw new Error("WhatsApp OTP provider is not configured");
  }

  const digits = phone.replace(/\D/g, "");
  const res = await fetch("https://control.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authkey: authKey,
    },
    body: JSON.stringify({
      integrated_number: integratedNumber,
      content_type: "template",
      payload: {
        messaging_product: "whatsapp",
        type: "template",
        template: {
          name: templateId,
          language: { code: "en", policy: "deterministic" },
          namespace: process.env["MSG91_WHATSAPP_NAMESPACE"] ?? "",
          to_and_components: [
            {
              to: [digits],
              components: {
                body_1: { type: "text", value: otp },
              },
            },
          ],
        },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    logger.error({ status: res.status, body }, "WhatsApp OTP send failed");
    throw new Error("Failed to send WhatsApp OTP");
  }
}
