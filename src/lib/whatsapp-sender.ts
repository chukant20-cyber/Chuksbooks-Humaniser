/**
 * WhatsApp Business Cloud API sender.
 *
 * Sends actual media messages (images) and text messages directly to a
 * WhatsApp number — no links, real attachments.
 *
 * Requires these env vars to be set:
 *   WHATSAPP_TOKEN           — Meta Cloud API access token
 *   WHATSAPP_PHONE_NUMBER_ID — Adjoa's business phone number ID
 *   WHATSAPP_RECIPIENT       — the phone number to receive order notifications
 *                              (Adjoa's personal WhatsApp, E.164 without +)
 *
 * Until credentials are configured, isWhatsAppConfigured() returns false and
 * the caller falls back to wa.me deep links.
 */

const META_GRAPH_API = "https://graph.facebook.com/v21.0";

export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
      process.env.WHATSAPP_RECIPIENT
  );
}

/**
 * Upload a media file (image) to WhatsApp and get a media ID.
 * The media ID is then used in sendImageMessage().
 *
 * The image must be publicly accessible via a URL — WhatsApp fetches it.
 */
async function uploadMediaByUrl(
  imageUrl: string,
  mimeType: string = "image/png"
): Promise<string> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const token = process.env.WHATSAPP_TOKEN!;

  const res = await fetch(
    `${META_GRAPH_API}/${phoneNumberId}/media?messaging_product=whatsapp`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        type: mimeType,
        url: imageUrl,
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp media upload failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  return data.id as string;
}

/**
 * Send a text message to the configured recipient.
 */
async function sendTextMessage(message: string): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const token = process.env.WHATSAPP_TOKEN!;
  const recipient = process.env.WHATSAPP_RECIPIENT!;

  const res = await fetch(`${META_GRAPH_API}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "text",
      text: { body: message },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp text send failed: ${res.status} ${text}`);
  }
}

/**
 * Send an image message to the configured recipient.
 *
 * WhatsApp needs the image to be accessible via a public URL. We pass the
 * URL directly — no separate upload step needed for the Cloud API.
 *
 * @param imageUrl  Public URL of the image
 * @param caption   Optional caption shown under the image
 */
async function sendImageMessage(
  imageUrl: string,
  caption?: string
): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const token = process.env.WHATSAPP_TOKEN!;
  const recipient = process.env.WHATSAPP_RECIPIENT!;

  const res = await fetch(`${META_GRAPH_API}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "image",
      image: {
        link: imageUrl,
        caption: caption,
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp image send failed: ${res.status} ${text}`);
  }
}

export interface SendOrderResult {
  ok: boolean;
  sentText: boolean;
  sentShoeImage: boolean;
  sentFootImage: boolean;
  errors: string[];
}

/**
 * Send a complete order notification to Adjoa's WhatsApp:
 *  1. A text message with the full structured order summary
 *  2. The selected shoe design image (as an actual image attachment)
 *  3. The customer's uploaded foot photo (as an actual image attachment)
 *
 * All images are sent as WhatsApp media messages — not links.
 */
export async function sendOrderViaWhatsApp(params: {
  orderNumber: string;
  messageText: string;
  shoeImageUrl?: string;
  shoeImageCaption?: string;
  footImageUrl?: string;
  footImageCaption?: string;
}): Promise<SendOrderResult> {
  const result: SendOrderResult = {
    ok: true,
    sentText: false,
    sentShoeImage: false,
    sentFootImage: false,
    errors: [],
  };

  // 1. Send the text summary
  try {
    await sendTextMessage(params.messageText);
    result.sentText = true;
    console.log(`[whatsapp] ✓ Sent order text for ${params.orderNumber}`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    result.errors.push(`text: ${msg}`);
    console.error(`[whatsapp] ✗ Text send failed: ${msg}`);
    result.ok = false;
  }

  // 2. Send the shoe design image
  if (params.shoeImageUrl) {
    try {
      await sendImageMessage(
        params.shoeImageUrl,
        params.shoeImageCaption ?? `Selected design — order ${params.orderNumber}`
      );
      result.sentShoeImage = true;
      console.log(`[whatsapp] ✓ Sent shoe image for ${params.orderNumber}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`shoe image: ${msg}`);
      console.error(`[whatsapp] ✗ Shoe image send failed: ${msg}`);
      // Don't fail the whole order if just the image fails
    }
  }

  // 3. Send the foot photo
  if (params.footImageUrl) {
    try {
      await sendImageMessage(
        params.footImageUrl,
        params.footImageCaption ?? `Customer foot photo — order ${params.orderNumber}`
      );
      result.sentFootImage = true;
      console.log(`[whatsapp] ✓ Sent foot photo for ${params.orderNumber}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`foot image: ${msg}`);
      console.error(`[whatsapp] ✗ Foot photo send failed: ${msg}`);
    }
  }

  return result;
}
