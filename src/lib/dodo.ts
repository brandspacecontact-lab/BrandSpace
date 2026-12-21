import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal Dodo Payments client (server only) — hosted checkout sessions,
 * payment lookup and webhook signature verification. No SDK dependency.
 *
 * Env:
 *   DODO_PAYMENTS_API_KEY        secret API key
 *   DODO_PAYMENTS_ENVIRONMENT    "live_mode" (default) or "test_mode"
 *   DODO_SLOT_PRODUCT_ID         id of the ₹500 "Client onboarding booking" product
 *   DODO_PAYMENTS_WEBHOOK_KEY    webhook signing secret ("whsec_…")
 */

export function dodoConfigured() {
  return Boolean(process.env.DODO_PAYMENTS_API_KEY && process.env.DODO_SLOT_PRODUCT_ID);
}

const baseUrl = () =>
  process.env.DODO_PAYMENTS_ENVIRONMENT === "test_mode" ? "https://test.dodopayments.com" : "https://live.dodopayments.com";

async function dodoFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Dodo ${path} responded ${res.status}: ${text.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

export type CheckoutInput = {
  returnUrl: string;
  metadata: Record<string, string>;
};

/** Creates a hosted checkout session for one unit of the slot product. */
export async function createSlotCheckout({ returnUrl, metadata }: CheckoutInput) {
  // No `customer` object on purpose: Dodo requires an email whenever one is
  // sent, and the enrollment form doesn't collect it — the hosted checkout asks.
  return dodoFetch<{ session_id: string; checkout_url: string }>("/checkouts", {
    method: "POST",
    body: JSON.stringify({
      product_cart: [{ product_id: process.env.DODO_SLOT_PRODUCT_ID, quantity: 1 }],
      return_url: returnUrl,
      metadata,
    }),
  });
}

export type DodoPayment = {
  payment_id: string;
  status?: string;
  metadata?: Record<string, string>;
  total_amount?: number;
  currency?: string;
};

export function getPayment(paymentId: string) {
  return dodoFetch<DodoPayment>(`/payments/${encodeURIComponent(paymentId)}`);
}

/**
 * Verifies a Standard Webhooks signature (the scheme Dodo uses):
 * HMAC-SHA256 over `${id}.${timestamp}.${rawBody}`, base64, header holds
 * space-separated "v1,<sig>" entries. Rejects timestamps older than 5 minutes.
 */
export function verifyWebhook(rawBody: string, headers: Headers, secret = process.env.DODO_PAYMENTS_WEBHOOK_KEY) {
  if (!secret) return false;
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signature = headers.get("webhook-signature");
  if (!id || !timestamp || !signature) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;

  const key = Buffer.from(secret.startsWith("whsec_") ? secret.slice(6) : secret, "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signature.split(" ").some((part) => {
    const [version, sig] = part.split(",");
    if (version !== "v1" || !sig) return false;
    const given = Buffer.from(sig, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
