import { site } from "@/data/site";

/**
 * Sends an internal notification to the BrandSpace team.
 * Uses the same delivery config as the contact form:
 *   RESEND_API_KEY (+ CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL) → email
 *   CONTACT_WEBHOOK_URL → JSON POST
 * Returns "not-configured" when neither is set (callers decide what to do).
 */

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function notifyTeam(subject: string, lines: readonly (readonly [string, string])[], replyTo?: string): Promise<"sent" | "not-configured"> {
  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "BrandSpace Website <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL ?? site.email],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        text: lines.map(([k, v]) => `${k}: ${v}`).join("\n\n"),
        html: `<h2>${escape(subject)}</h2>${lines.map(([k, v]) => `<p><strong>${escape(k)}</strong><br>${escape(v).replace(/\n/g, "<br>")}</p>`).join("")}`,
      }),
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    return "sent";
  }

  if (process.env.CONTACT_WEBHOOK_URL) {
    const res = await fetch(process.env.CONTACT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, fields: Object.fromEntries(lines), receivedAt: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    return "sent";
  }

  return "not-configured";
}
