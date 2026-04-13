/**
 * Billing — Polar.sh integration.
 *
 * Flow:
 *   1. User clicks "Upgrade" → `createCheckoutSession` action
 *      returns a hosted checkout URL and we send them there.
 *   2. On successful payment Polar POSTs to `/billing/webhook`
 *      (see `http.ts`), which calls `upsertFromWebhook` to flip
 *      the user's plan and reset their quota.
 *   3. User clicks "Manage subscription" → `createCustomerPortalSession`
 *      returns a Polar-hosted portal URL where they can cancel/update.
 *
 * Env vars required (set in Convex dashboard):
 *   POLAR_ACCESS_TOKEN      — Polar API key
 *   POLAR_WEBHOOK_SECRET    — Standard Webhooks secret (starts with "whsec_")
 *   POLAR_SERVER            — "sandbox" or "production" (defaults to production)
 *   POLAR_PRODUCT_PRO       — Polar product ID for the Pro plan
 *   NEXT_PUBLIC_APP_URL     — Base URL for success/cancel redirects
 */

import { v } from "convex/values";
import { action, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { extractUserId } from "./lib/permissions";
import { getPolarProductId, PLANS, type PlanId } from "./lib/plans";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getPolarBaseUrl(): string {
  const server = process.env.POLAR_SERVER;
  return server === "sandbox"
    ? "https://sandbox-api.polar.sh"
    : "https://api.polar.sh";
}

function getAppUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url) throw new Error("NEXT_PUBLIC_APP_URL is not configured");
  return url.replace(/\/$/, "");
}

function getMonthStart(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

function getNextMonthStart(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
}

async function polarFetch(
  path: string,
  init: RequestInit = {}
): Promise<unknown> {
  const token = process.env.POLAR_ACCESS_TOKEN;
  if (!token) throw new Error("POLAR_ACCESS_TOKEN is not configured");

  const res = await fetch(`${getPolarBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Polar API ${path} failed (${res.status}): ${body}`);
  }

  return (await res.json()) as unknown;
}

// ---------------------------------------------------------------------------
// Queries / internal helpers
// ---------------------------------------------------------------------------

export const getSubscriptionByUserId = internalQuery({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
  },
});

export const getSubscriptionByPolarCustomerId = internalQuery({
  args: { polarCustomerId: v.string() },
  handler: async (ctx, { polarCustomerId }) => {
    return await ctx.db
      .query("subscriptions")
      .withIndex("by_polarCustomerId", (q) =>
        q.eq("polarCustomerId", polarCustomerId)
      )
      .first();
  },
});

// ---------------------------------------------------------------------------
// Actions (called from client)
// ---------------------------------------------------------------------------

/**
 * Creates a Polar checkout session for the given plan and returns its URL.
 */
export const createCheckoutSession = action({
  args: {
    plan: v.union(v.literal("pro"), v.literal("team")),
  },
  handler: async (ctx, { plan }): Promise<{ url: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const productId = getPolarProductId(plan);
    if (!productId) {
      throw new Error(
        `Polar product ID not configured for plan "${plan}". Set ${PLANS[plan].polarProductEnv}.`
      );
    }

    const appUrl = getAppUrl();

    const body: Record<string, unknown> = {
      products: [productId],
      success_url: `${appUrl}/settings?checkout=success`,
      metadata: {
        userId,
        plan,
      },
    };
    if (identity.email) body.customer_email = identity.email;

    const result = (await polarFetch("/v1/checkouts/", {
      method: "POST",
      body: JSON.stringify(body),
    })) as { url?: string };

    if (!result.url) {
      throw new Error("Polar did not return a checkout URL");
    }

    return { url: result.url };
  },
});

/**
 * Creates a Polar customer portal session so the user can manage their
 * subscription (cancel, update payment method, view invoices).
 */
export const createCustomerPortalSession = action({
  args: {},
  handler: async (ctx): Promise<{ url: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const subscription: Doc<"subscriptions"> | null = await ctx.runQuery(
      internal.billing.getSubscriptionByUserId,
      { userId }
    );

    if (!subscription?.polarCustomerId) {
      throw new Error(
        "No active subscription found. Upgrade to Pro to manage billing."
      );
    }

    const result = (await polarFetch("/v1/customer-sessions/", {
      method: "POST",
      body: JSON.stringify({ customer_id: subscription.polarCustomerId }),
    })) as { customer_portal_url?: string };

    if (!result.customer_portal_url) {
      throw new Error("Polar did not return a portal URL");
    }

    return { url: result.customer_portal_url };
  },
});

// ---------------------------------------------------------------------------
// Webhook ingestion (called from http.ts)
// ---------------------------------------------------------------------------

/**
 * Normalized subscription payload from Polar webhook events. We accept
 * `v.any()` on the Polar object shape since the schema is partial and
 * Polar may add fields.
 */
export const upsertFromWebhook = internalMutation({
  args: {
    eventType: v.string(),
    subscription: v.any(),
  },
  handler: async (ctx, { eventType, subscription: sub }) => {
    // Pull userId from metadata (we set this during checkout creation).
    const userId: string | undefined =
      sub?.metadata?.userId ?? sub?.customer?.metadata?.userId;

    if (!userId) {
      // Try to find existing subscription by polar customer id
      const polarCustomerId: string | undefined =
        sub?.customer_id ?? sub?.customer?.id;
      if (!polarCustomerId) {
        console.error(
          "[billing webhook] no userId in metadata and no customer_id — ignoring",
          eventType
        );
        return;
      }
      const existing = await ctx.db
        .query("subscriptions")
        .withIndex("by_polarCustomerId", (q) =>
          q.eq("polarCustomerId", polarCustomerId)
        )
        .first();
      if (!existing) {
        console.error(
          "[billing webhook] no userId and no matching subscription for customer",
          polarCustomerId
        );
        return;
      }
      return await applyWebhookUpdate(ctx, existing._id, existing.userId, sub);
    }

    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      return await applyWebhookUpdate(ctx, existing._id, userId, sub);
    }

    // No local row yet — create one. This happens when a user upgrades
    // before ever triggering an AI generation.
    const now = Date.now();
    const plan = resolvePlanFromProductId(sub?.product_id ?? sub?.product?.id);
    await ctx.db.insert("subscriptions", {
      userId,
      plan,
      generationsUsed: 0,
      generationsLimit: PLANS[plan].generationsPerMonth,
      currentPeriodStart:
        parseTimestamp(sub?.current_period_start) ?? getMonthStart(now),
      currentPeriodEnd:
        parseTimestamp(sub?.current_period_end) ?? getNextMonthStart(now),
      createdAt: now,
      updatedAt: now,
      polarCustomerId: sub?.customer_id ?? sub?.customer?.id,
      polarSubscriptionId: sub?.id,
      status: normalizeStatus(sub?.status),
      cancelAtPeriodEnd: Boolean(sub?.cancel_at_period_end),
    });
  },
});

async function applyWebhookUpdate(
  ctx: {
    db: {
      patch: (
        id: Id<"subscriptions">,
        patch: Partial<Doc<"subscriptions">>
      ) => Promise<void>;
    };
  },
  id: Id<"subscriptions">,
  _userId: string,
  sub: Record<string, unknown>
) {
  const now = Date.now();
  const plan = resolvePlanFromProductId(
    (sub.product_id as string | undefined) ??
      (sub.product as { id?: string } | undefined)?.id
  );
  const status = normalizeStatus(sub.status as string | undefined);

  // If subscription is no longer paying, drop them to free.
  const effectivePlan: PlanId =
    status === "canceled" || status === "incomplete" ? "free" : plan;

  const patch: Partial<Doc<"subscriptions">> = {
    plan: effectivePlan,
    generationsLimit: PLANS[effectivePlan].generationsPerMonth,
    polarCustomerId:
      (sub.customer_id as string | undefined) ??
      (sub.customer as { id?: string } | undefined)?.id,
    polarSubscriptionId: sub.id as string | undefined,
    status,
    cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
    updatedAt: now,
  };

  // If Polar gives us billing period boundaries, sync them and reset usage.
  const periodStart = parseTimestamp(sub.current_period_start);
  const periodEnd = parseTimestamp(sub.current_period_end);
  if (periodStart !== undefined) patch.currentPeriodStart = periodStart;
  if (periodEnd !== undefined) patch.currentPeriodEnd = periodEnd;
  // On a fresh period, reset usage.
  if (
    periodStart !== undefined &&
    periodStart !== undefined /* redundant, keep for clarity */
  ) {
    patch.generationsUsed = 0;
  }

  await ctx.db.patch(id, patch);
}

function parseTimestamp(value: unknown): number | undefined {
  if (typeof value === "number") return value * (value < 1e12 ? 1000 : 1);
  if (typeof value === "string") {
    const t = Date.parse(value);
    return Number.isNaN(t) ? undefined : t;
  }
  return undefined;
}

function normalizeStatus(
  raw: string | undefined
): Doc<"subscriptions">["status"] {
  if (!raw) return undefined;
  switch (raw) {
    case "active":
    case "trialing":
    case "past_due":
    case "canceled":
    case "incomplete":
      return raw;
    // Polar sometimes uses these — map to our values:
    case "unpaid":
      return "past_due";
    case "incomplete_expired":
      return "canceled";
    default:
      return undefined;
  }
}

function resolvePlanFromProductId(
  productId: string | undefined
): PlanId {
  if (!productId) return "free";
  for (const [planId, cfg] of Object.entries(PLANS)) {
    if (!cfg.polarProductEnv) continue;
    if (process.env[cfg.polarProductEnv] === productId) {
      return planId as PlanId;
    }
  }
  return "free";
}
