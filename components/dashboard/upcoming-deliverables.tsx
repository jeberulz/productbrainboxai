"use client";

import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import { PackageDeliveredIcon } from "@hugeicons/core-free-icons";
import { PhaseTag } from "@/components/shared/phase-tag";
import type { Deliverable, Phase, DeliverableStatus } from "@/lib/types";
import { DELIVERABLE_STATUSES } from "@/lib/types";

interface UpcomingDeliverablesProps {
  deliverables: Deliverable[];
  phases: Phase[];
}

function getStatusDot(status: DeliverableStatus): string {
  const config = DELIVERABLE_STATUSES.find((s) => s.value === status);
  if (!config) return "bg-muted-foreground";
  switch (status) {
    case "not_started":
      return "bg-muted-foreground";
    case "in_progress":
      return "bg-amber-500 dark:bg-amber-400";
    case "in_review":
      return "bg-purple-500 dark:bg-purple-400";
    case "complete":
      return "bg-emerald-500 dark:bg-emerald-400";
    default:
      return "bg-muted-foreground";
  }
}

export function UpcomingDeliverables({
  deliverables,
  phases,
}: UpcomingDeliverablesProps) {
  const phaseMap = useMemo(() => {
    const map = new Map<string, Phase>();
    for (const phase of phases) {
      map.set(phase._id, phase);
    }
    return map;
  }, [phases]);

  const upcoming = useMemo(() => {
    return deliverables
      .filter((d) => d.status !== "complete")
      .sort((a, b) => a.dayDue - b.dayDue)
      .slice(0, 5);
  }, [deliverables]);

  if (upcoming.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Deliverables</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-md bg-muted">
              <HugeiconsIcon
                icon={PackageDeliveredIcon}
                size={20}
                strokeWidth={2}
                className="text-muted-foreground"
              />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              All caught up
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              No upcoming deliverables to show.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Deliverables</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {upcoming.map((deliverable) => {
            const phase = phaseMap.get(deliverable.phaseId);
            return (
              <div
                key={deliverable._id}
                className="flex items-center gap-3 rounded-md border border-border/50 px-3 py-2.5 transition-colors hover:bg-accent/50"
              >
                <span
                  className={`size-2 shrink-0 rounded-full ${getStatusDot(deliverable.status)}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {deliverable.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className="text-[10px] uppercase tracking-wider"
                    >
                      {deliverable.format}
                    </Badge>
                    {phase && (
                      <PhaseTag name={phase.name} color={phase.color} />
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="text-xs font-medium text-muted-foreground">
                    Day {deliverable.dayDue}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
