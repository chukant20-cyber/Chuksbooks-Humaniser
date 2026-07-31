/**
 * Email sender with real image attachments.
 *
 * Sends an email to Adjoa's inbox with the order summary AND both images
 * (shoe design + foot photo) attached as actual files — not links.
 *
 * Requires these env vars:
 *   SMTP_HOST     — e.g. smtp.gmail.com
 *   SMTP_PORT     — e.g. 465 (SSL) or 587 (TLS)
 *   SMTP_USER     — sender email, e.g. orders@feetsbyadjoa.ng
 *   SMTP_PASS     — sender password / app-specific password
 *   SMTP_FROM     — display name, e.g. "Feets by Adjoa Orders"
 *   CONTACT.email — recipient (Adjoa's inbox), already in contact.ts
 *
 * Until credentials are configured, isEmailConfigured() returns false and
 * the caller falls back to mailto: links.
 */
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import { CONTACT } from "@/lib/contact";

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function getTransporter() {
  const port = parseInt(process.env.SMTP_PORT ?? "465", 10);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  } as nodemailer.TransportOptions);
}

interface Attachment {
  filename: string;
  path?: string;        // local file path
  content?: Buffer;     // or inline content
  contentType?: string;
  cid?: string;         // content ID for inline embedding
}

export interface SendEmailResult {
  ok: boolean;
  messageId?: string;
  error?: string;
  attachmentsSent: number;
}

/**
 * Send an email to Adjoa with the order summary and both images attached
 * as real file attachments (visible in any email client — no link clicking).
 */
export async function sendOrderViaEmail(params: {
  orderNumber: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  shoeImagePath?: string;  // absolute path on disk
  footImagePath?: string;  // absolute path on disk
}): Promise<SendEmailResult> {
  const attachments: Attachment[] = [];

  if (params.shoeImagePath && fs.existsSync(params.shoeImagePath)) {
    attachments.push({
      filename: `design-${params.orderNumber}.png`,
      path: params.shoeImagePath,
      contentType: "image/png",
    });
  }

  if (params.footImagePath && fs.existsSync(params.footImagePath)) {
    const ext = path.extname(params.footImagePath).slice(1) || "jpg";
    attachments.push({
      filename: `foot-photo-${params.orderNumber}.${ext}`,
      path: params.footImagePath,
      contentType: `image/${ext === "jpg" ? "jpeg" : ext}`,
    });
  }

  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from:
        process.env.SMTP_FROM ??
        `"Feets by Adjoa Orders" <${process.env.SMTP_USER}>`,
      to: CONTACT.email,
      subject: params.subject,
      text: params.textBody,
      html: params.htmlBody,
      attachments,
    });

    console.log(
      `[email] ✓ Sent order ${params.orderNumber} to ${CONTACT.email} ` +
        `(${attachments.length} attachments, id=${info.messageId})`
    );

    return {
      ok: true,
      messageId: info.messageId,
      attachmentsSent: attachments.length,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[email] ✗ Send failed: ${msg}`);
    return {
      ok: false,
      error: msg,
      attachmentsSent: 0,
    };
  }
}
