import "server-only";
import nodemailer from "nodemailer";

/**
 * Sends one email. In development the message is printed in the terminal (like SMS).
 * In production set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and MAIL_FROM (e.g. "Tractor <no-reply@tractor-club.com>").
 */
export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<void> {
  if (process.env.NODE_ENV !== "production" && !process.env.SMTP_HOST) {
    console.log(`[EMAIL -> ${to}] ${subject}\n${text}`);
    return;
  }
  if (!process.env.SMTP_HOST) throw new Error("SMTP is not configured");

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transport.sendMail({ from: process.env.MAIL_FROM ?? process.env.SMTP_USER, to, subject, text, html });
}

export function otpEmail(code: string) {
  const subject = `کد ورود تراکتور: ${code} / Tractor login code: ${code}`;
  const text = `کد ورود شما: ${code}\nاین کد ۵ دقیقه اعتبار دارد. اگر شما درخواست نکرده‌اید، این ایمیل را نادیده بگیرید.\n\nYour login code: ${code}\nIt is valid for 5 minutes. If you did not ask for it, ignore this email.`;
  const html = `<div style="font-family:Tahoma,Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #eee;border-radius:16px;text-align:center">
    <h2 style="color:#ca0000;margin:0 0 12px">باشگاه تراکتور</h2>
    <p style="color:#444">کد ورود شما / Your login code</p>
    <p dir="ltr" style="font-size:34px;letter-spacing:8px;font-weight:800;margin:16px 0">${code}</p>
    <p style="color:#888;font-size:12px">۵ دقیقه اعتبار دارد · valid for 5 minutes</p></div>`;
  return { subject, text, html };
}
