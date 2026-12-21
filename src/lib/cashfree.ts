import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Minimal Cashfree Payment Gateway client (server only): create order, fetch
 * order, verify webhook signatures. No SDK dependency.
 *
 * Env:
 *   CASHFREE_APP_ID          App ID (x-client-id)
 *   CASHFREE_SECRET_KEY      Secret key (x-client-secret); also signs webhooks
 *   CASHFREE_ENVIRONMENT     "production" (default) or "sandbox"
 */

const API_VERSION = "2025-01-01";

export function cashfreeConfigured() {
  return Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY);
}

export const cashfreeMode = (): "sandbox" | "production" =>
  process.env.CASHFREE_ENVIRONMENT === "sandbox" ? "sandbox" : "production";

const baseUrl = () => (cashfreeMode() === "sandbox" ? "https://sandbox.cashfree.com/pg" : "https://api.cashfree.com/pg");

async function cfFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      "x-client-id": process.env.CASHFREE_APP_ID ?? "",
      "x-client-secret": process.env.CASHFREE_SECRET_KEY ?? "",
      "x-api-version": API_VERSION,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Cashfree ${path} responded ${res.status}: ${text.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

/**
 * Cashfree wants a 10-digit Indian number, or "+<country code><number>" for
 * international ones.
 */
export function cashfreePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return `+${digits}`;
}

export type CashfreeOrder = {
  order_id: string;
  order_status?: "ACTIVE" | "PAID" | "EXPIRED" | "TERMINATED" | "TERMINATION_REQUESTED" | string;
  order_amount?: number;
  payment_session_id?: string;
  order_tags?: Record<string, string> | null;
};

export type CreateOrderInput = {
  amountInr: number;
  customer: { name: string; phone: string };
  /** Must contain "{order_id}"; Cashfree substitutes it. */
  returnUrl: string;
  notifyUrl: string;
  /** At most 10 tags, each value 1–255 characters. */
  tags: Record<string, string>;
};

export function createCashfreeOrder({ amountInr, customer, returnUrl, notifyUrl, tags }: CreateOrderInput) {
  const orderId = `bs_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;
  const cleanTags = Object.fromEntries(
    Object.entries(tags)
      .filter(([, v]) => v.trim().length > 0)
      .slice(0, 10)
      .map(([k, v]) => [k, v.slice(0, 255)]),
  );
  return cfFetch<CashfreeOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({
      order_id: orderId,
      order_amount: amountInr,
      order_currency: "INR",
      customer_details: {
        customer_id: `cust_${randomBytes(6).toString("hex")}`,
        customer_name: customer.name.slice(0, 100),
        customer_phone: cashfreePhone(customer.phone),
      },
      order_meta: { return_url: returnUrl, notify_url: notifyUrl },
      order_note: "BrandSpace growth slot booking",
      order_tags: cleanTags,
    }),
  });
}

export function getCashfreeOrder(orderId: string) {
  return cfFetch<CashfreeOrder>(`/orders/${encodeURIComponent(orderId)}`);
}

/**
 * Cashfree webhook signature: base64(HMAC-SHA256(timestamp + rawBody, secretKey)),
 * sent in x-webhook-signature with the timestamp in x-webhook-timestamp.
 * Rejects timestamps older than 10 minutes.
 */
export function verifyCashfreeWebhook(rawBody: string, headers: Headers, secret = process.env.CASHFREE_SECRET_KEY) {
  if (!secret) return false;
  const timestamp = headers.get("x-webhook-timestamp");
  const signature = headers.get("x-webhook-signature");
  if (!timestamp || !signature) return false;
  const ts = Number(timestamp);
  const ms = ts > 1e12 ? ts : ts * 1000;
  if (!Number.isFinite(ms) || Math.abs(Date.now() - ms) > 10 * 60_000) return false;
  const expected = createHmac("sha256", secret).update(timestamp + rawBody).digest();
  const given = Buffer.from(signature, "base64");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
