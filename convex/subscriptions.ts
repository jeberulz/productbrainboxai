import { query } from "./_generated/server";
import { extractUserId } from "./lib/permissions";
import { PLANS, VISIBLE_PLANS } from "./lib/plans";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getMonthStart(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

function getNextMonthStart(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export const getForCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const now = Date.now();

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!subscription) {
      const periodStart = getMonthStart(now);
      const periodEnd = getNextMonthStart(now);
      const limit = PLANS.free.generationsPerMonth;
      return {
        _id: null,
        plan: "free" as const,
        generationsUsed: 0,
        generationsLimit: limit,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        remaining: limit,
        status: undefined,
        cancelAtPeriodEnd: false,
      };
    }

    // If the billing period has expired, present a reset view.
    // The actual DB reset happens in the mutation path.
    if (now >= subscription.currentPeriodEnd) {
      const freshPeriodStart = getMonthStart(now);
      const freshPeriodEnd = getNextMonthStart(now);
      const remaining = Math.max(0, subscription.generationsLimit);
      return {
        _id: subscription._id,
        plan: subscription.plan,
        generationsUsed: 0,
        generationsLimit: subscription.generationsLimit,
        currentPeriodStart: freshPeriodStart,
        currentPeriodEnd: freshPeriodEnd,
        remaining,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd ?? false,
      };
    }

    const remaining = Math.max(
      0,
      subscription.generationsLimit - subscription.generationsUsed
    );

    return {
      _id: subscription._id,
      plan: subscription.plan,
      generationsUsed: subscription.generationsUsed,
      generationsLimit: subscription.generationsLimit,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      remaining,
      status: subscription.status,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd ?? false,
    };
  },
});

/**
 * Catalog of plans for the billing UI. Static config from `lib/plans.ts`.
 */
export const listPlans = query({
  args: {},
  handler: async () => {
    return VISIBLE_PLANS.map((id) => {
      const plan = PLANS[id];
      return {
        id: plan.id,
        displayName: plan.displayName,
        description: plan.description,
        priceCents: plan.priceCents,
        generationsPerMonth: plan.generationsPerMonth,
        features: plan.features,
      };
    });
  },
});

export const getUsageStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const userId = extractUserId(identity.subject);
    const periodStart = getMonthStart(Date.now());

    const usageRecords = await ctx.db
      .query("generationUsage")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    // Filter to current billing period
    const currentPeriodRecords = usageRecords.filter(
      (r) => r.createdAt >= periodStart
    );

    let totalCost = 0;
    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    const projectIds = new Set<string>();

    for (const record of currentPeriodRecords) {
      totalCost += record.cost;
      totalInputTokens += record.inputTokens;
      totalOutputTokens += record.outputTokens;
      projectIds.add(record.projectId);
    }

    return {
      totalCost,
      totalInputTokens,
      totalOutputTokens,
      generationCount: projectIds.size,
    };
  },
});
