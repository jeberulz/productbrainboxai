/**
 * Plan configuration — single source of truth for billing plans.
 *
 * Pricing/limits here power both Convex quota enforcement and the
 * /settings billing UI. Polar product IDs come from env vars so the
 * same code works across dev/staging/prod.
 */

import { PLAN_LIMITS, type SubscriptionPlan } from "../ai/types";

export type PlanId = SubscriptionPlan;

export interface PlanConfig {
  id: PlanId;
  displayName: string;
  description: string;
  /** Price in USD cents. 0 = free. */
  priceCents: number;
  /** Env var name holding the Polar product ID (undefined for free). */
  polarProductEnv?: string;
  generationsPerMonth: number;
  features: string[];
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    displayName: "Free",
    description: "Try ProductBrainBox with limited generations.",
    priceCents: 0,
    generationsPerMonth: PLAN_LIMITS.free.generationsPerMonth,
    features: [
      `${PLAN_LIMITS.free.generationsPerMonth} AI generations per month`,
      "Standard quality (Claude Haiku)",
      "Unlimited projects",
      "Collaboration & comments",
    ],
  },
  pro: {
    id: "pro",
    displayName: "Pro",
    description: "For builders shipping products solo.",
    priceCents: 1900,
    polarProductEnv: "POLAR_PRODUCT_PRO",
    generationsPerMonth: PLAN_LIMITS.pro.generationsPerMonth,
    features: [
      `${PLAN_LIMITS.pro.generationsPerMonth} AI generations per month`,
      "Premium quality (Claude Sonnet 4)",
      "Deep research reports",
      "Priority support",
    ],
  },
  // Team is defined for schema compatibility but hidden from the UI until v2.
  team: {
    id: "team",
    displayName: "Team",
    description: "Coming soon.",
    priceCents: 4900,
    polarProductEnv: "POLAR_PRODUCT_TEAM",
    generationsPerMonth: PLAN_LIMITS.team.generationsPerMonth,
    features: [],
  },
};

/** Plans shown on the /settings billing UI. Team is hidden until v2. */
export const VISIBLE_PLANS: PlanId[] = ["free", "pro"];

export function getPlan(id: PlanId): PlanConfig {
  return PLANS[id];
}

/**
 * Resolve the Polar product ID for a paid plan from env vars.
 * Returns undefined for free (or if the env var isn't configured).
 */
export function getPolarProductId(id: PlanId): string | undefined {
  const envName = PLANS[id].polarProductEnv;
  if (!envName) return undefined;
  return process.env[envName];
}
