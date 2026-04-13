"use client";

import { useMemo, useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

function formatPrice(cents: number): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(0)}/mo`;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BillingSection() {
  const subscription = useQuery(api.subscriptions.getForCurrentUser);
  const plans = useQuery(api.subscriptions.listPlans);
  const createCheckout = useAction(api.billing.createCheckoutSession);
  const createPortal = useAction(api.billing.createCustomerPortalSession);

  const [busyAction, setBusyAction] = useState<string | null>(null);

  const usagePercent = useMemo(() => {
    if (!subscription || subscription.generationsLimit === 0) return 0;
    return Math.min(
      100,
      Math.round(
        (subscription.generationsUsed / subscription.generationsLimit) * 100
      )
    );
  }, [subscription]);

  async function handleUpgrade(plan: "pro") {
    setBusyAction(`upgrade-${plan}`);
    try {
      const { url } = await createCheckout({ plan });
      window.location.href = url;
    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error ? err.message : "Failed to start checkout"
      );
      setBusyAction(null);
    }
  }

  async function handleManage() {
    setBusyAction("manage");
    try {
      const { url } = await createPortal({});
      window.location.href = url;
    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error ? err.message : "Failed to open billing portal"
      );
      setBusyAction(null);
    }
  }

  if (!subscription || !plans) {
    return (
      <Card id="billing">
        <CardHeader>
          <CardTitle>Billing & plan</CardTitle>
          <CardDescription>Your subscription and usage.</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  const currentPlan = plans.find((p) => p.id === subscription.plan);
  const isPaid = subscription.plan !== "free";

  return (
    <Card id="billing">
      <CardHeader>
        <CardTitle>Billing & plan</CardTitle>
        <CardDescription>
          Manage your subscription and monitor AI generation usage.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current plan + usage */}
        <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {currentPlan?.displayName ?? subscription.plan}
                </span>
                {subscription.status && (
                  <Badge
                    variant={
                      subscription.status === "active" ||
                      subscription.status === "trialing"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {subscription.status}
                  </Badge>
                )}
                {subscription.cancelAtPeriodEnd && (
                  <Badge variant="secondary">Cancels at period end</Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Renews {formatDate(subscription.currentPeriodEnd)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-sm font-semibold">
                {formatPrice(currentPlan?.priceCents ?? 0)}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">AI generations</span>
              <span className="tabular-nums">
                {subscription.generationsUsed} / {subscription.generationsLimit}
              </span>
            </div>
            <Progress value={usagePercent} />
          </div>

          {isPaid && (
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={handleManage}
                disabled={busyAction === "manage"}
              >
                {busyAction === "manage"
                  ? "Opening..."
                  : "Manage subscription"}
              </Button>
            </div>
          )}
        </div>

        {/* Plan catalog (only show upgrade path for free users) */}
        {!isPaid && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Upgrade</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {plans.map((plan) => {
                const isCurrent = plan.id === subscription.plan;
                return (
                  <div
                    key={plan.id}
                    className="rounded-lg border p-4 flex flex-col gap-3"
                  >
                    <div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-semibold">
                          {plan.displayName}
                        </span>
                        <span className="text-sm font-medium">
                          {formatPrice(plan.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {plan.description}
                      </p>
                    </div>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      {plan.features.map((feature) => (
                        <li key={feature}>• {feature}</li>
                      ))}
                    </ul>
                    {isCurrent ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled
                        className="mt-auto"
                      >
                        Current plan
                      </Button>
                    ) : plan.id === "pro" ? (
                      <Button
                        size="sm"
                        onClick={() => handleUpgrade("pro")}
                        disabled={busyAction === "upgrade-pro"}
                        className="mt-auto"
                      >
                        {busyAction === "upgrade-pro"
                          ? "Redirecting..."
                          : "Upgrade to Pro"}
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
