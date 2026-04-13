import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { auth } from "./auth";

const http = httpRouter();
auth.addHttpRoutes(http);

// ---------------------------------------------------------------------------
// Polar webhooks
// ---------------------------------------------------------------------------

/**
 * Polar posts Standard Webhooks (https://standardwebhooks.com/) signed events
 * to this endpoint. We verify the signature against `POLAR_WEBHOOK_SECRET`
 * and then route subscription.* events through `billing.upsertFromWebhook`.
 */
const polarWebhook = httpAction(async (ctx, request) => {
  const secretRaw = process.env.POLAR_WEBHOOK_SECRET;
  if (!secretRaw) {
    console.error("[polar webhook] POLAR_WEBHOOK_SECRET is not set");
    return new Response("Webhook secret not configured", { status: 500 });
  }

  const body = await request.text();
  const webhookId = request.headers.get("webhook-id");
  const webhookTimestamp = request.headers.get("webhook-timestamp");
  const webhookSignature = request.headers.get("webhook-signature");

  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return new Response("Missing webhook headers", { status: 400 });
  }

  // Standard Webhooks spec:
  //   signed_content = `${id}.${timestamp}.${body}`
  //   signature       = base64(HMAC-SHA256(secret, signed_content))
  // The secret may be prefixed "whsec_" with base64-encoded bytes after.
  const secretBytes = (() => {
    if (secretRaw.startsWith("whsec_")) {
      const b64 = secretRaw.slice("whsec_".length);
      const bin = atob(b64);
      const buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      return buf;
    }
    return new TextEncoder().encode(secretRaw);
  })();

  const key = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const toSign = new TextEncoder().encode(
    `${webhookId}.${webhookTimestamp}.${body}`
  );
  const signatureBuf = await crypto.subtle.sign("HMAC", key, toSign);
  const expectedSignature = btoa(
    String.fromCharCode(...new Uint8Array(signatureBuf))
  );

  // Header may contain multiple space-separated "v1,<sig>" values.
  const providedSignatures = webhookSignature
    .split(" ")
    .map((entry) => {
      const [version, sig] = entry.split(",");
      return version === "v1" ? sig : null;
    })
    .filter((s): s is string => s !== null);

  const isValid = providedSignatures.some((sig) => sig === expectedSignature);

  if (!isValid) {
    console.warn("[polar webhook] invalid signature");
    return new Response("Invalid signature", { status: 401 });
  }

  // Reject old timestamps (>5 min) to avoid replay.
  const tsMs = Number(webhookTimestamp) * 1000;
  if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
    return new Response("Stale webhook", { status: 400 });
  }

  let event: { type?: string; data?: unknown };
  try {
    event = JSON.parse(body);
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const type = event.type ?? "";
  const data = event.data as Record<string, unknown> | undefined;

  // We only care about subscription lifecycle events for now.
  if (type.startsWith("subscription.") && data) {
    try {
      await ctx.runMutation(internal.billing.upsertFromWebhook, {
        eventType: type,
        subscription: data,
      });
    } catch (err) {
      console.error("[polar webhook] upsertFromWebhook failed", err);
      return new Response("Internal error", { status: 500 });
    }
  }

  return new Response("ok", { status: 200 });
});

http.route({
  path: "/billing/webhook",
  method: "POST",
  handler: polarWebhook,
});

export default http;
