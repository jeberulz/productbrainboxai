"use client";

import { useMemo, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { DeliverableRow } from "@/components/deliverables/deliverable-row";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type {
  Deliverable,
  DeliverableStatus,
  Phase,
  ProjectMember,
} from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface DeliverableListProps {
  deliverables: Deliverable[];
  phases: Phase[];
  members: ProjectMember[];
  canEdit: boolean;
  onStatusChange: (id: Id<"deliverables">, status: DeliverableStatus) => void;
}

interface DeliverableGroup {
  phase: Phase;
  deliverables: Deliverable[];
  completionPercent: number;
  completeCount: number;
}

export function DeliverableList({
  deliverables,
  phases,
  members,
  canEdit,
  onStatusChange,
}: DeliverableListProps) {
  // Track which groups are collapsed
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    new Set()
  );

  const toggleGroup = useCallback((phaseId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(phaseId)) {
        next.delete(phaseId);
      } else {
        next.add(phaseId);
      }
      return next;
    });
  }, []);

  // Build a map of phase ID -> Phase for quick lookup
  const phaseMap = useMemo(() => {
    const map = new Map<string, Phase>();
    for (const phase of phases) {
      map.set(phase._id, phase);
    }
    return map;
  }, [phases]);

  // Group deliverables by phase, maintaining phase order
  const groups = useMemo(() => {
    const grouped = new Map<string, Deliverable[]>();
    const unassigned: Deliverable[] = [];

    for (const deliverable of deliverables) {
      const phaseIdStr = deliverable.phaseId as string;
      if (phaseIdStr && phaseMap.has(phaseIdStr)) {
        const existing = grouped.get(phaseIdStr) ?? [];
        existing.push(deliverable);
        grouped.set(phaseIdStr, existing);
      } else {
        unassigned.push(deliverable);
      }
    }

    // Build ordered groups based on phase order
    const result: DeliverableGroup[] = [];
    const sortedPhases = [...phases].sort((a, b) => a.order - b.order);

    for (const phase of sortedPhases) {
      const phaseDeliverables = grouped.get(phase._id);
      if (phaseDeliverables && phaseDeliverables.length > 0) {
        phaseDeliverables.sort((a, b) => a.order - b.order);
        const completeCount = phaseDeliverables.filter(
          (d) => d.status === "complete"
        ).length;
        const completionPercent =
          phaseDeliverables.length > 0
            ? Math.round((completeCount / phaseDeliverables.length) * 100)
            : 0;
        result.push({
          phase,
          deliverables: phaseDeliverables,
          completionPercent,
          completeCount,
        });
      }
    }

    // Add unassigned group at the end if there are any
    if (unassigned.length > 0) {
      unassigned.sort((a, b) => a.order - b.order);
      const unassignedPhase: Phase = {
        _id: "unassigned" as Id<"phases">,
        _creationTime: 0,
        projectId: "" as Id<"projects">,
        name: "Unassigned",
        description: "Deliverables without a phase",
        order: 999,
        color: "#6b7280",
        startDay: 0,
        endDay: 0,
      };
      const completeCount = unassigned.filter(
        (d) => d.status === "complete"
      ).length;
      const completionPercent =
        unassigned.length > 0
          ? Math.round((completeCount / unassigned.length) * 100)
          : 0;
      result.push({
        phase: unassignedPhase,
        deliverables: unassigned,
        completionPercent,
        completeCount,
      });
    }

    return result;
  }, [deliverables, phases, phaseMap]);

  return (
    <div className="flex flex-col" role="table" aria-label="Deliverable list">
      {groups.map((group) => {
        const isOpen = !collapsedGroups.has(group.phase._id);

        return (
          <Collapsible
            key={group.phase._id}
            open={isOpen}
            onOpenChange={() => toggleGroup(group.phase._id)}
          >
            <div role="rowgroup">
              {/* Phase group header */}
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="sticky top-0 z-10 flex w-full items-center gap-3 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-sm transition-colors hover:bg-muted/30"
                >
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    strokeWidth={2}
                    className={cn(
                      "size-3 text-muted-foreground transition-transform duration-150",
                      !isOpen && "-rotate-90"
                    )}
                  />
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: group.phase.color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-foreground">
                    {group.phase.name}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {group.completeCount}/{group.deliverables.length}
                  </span>
                  <div className="ml-auto flex w-24 items-center gap-2">
                    <Progress
                      value={group.completionPercent}
                      className="h-1"
                    />
                    <span className="w-8 text-right text-[10px] tabular-nums text-muted-foreground">
                      {group.completionPercent}%
                    </span>
                  </div>
                </button>
              </CollapsibleTrigger>

              {/* Deliverable rows */}
              <CollapsibleContent>
                {group.deliverables.map((deliverable) => (
                  <DeliverableRow
                    key={deliverable._id}
                    deliverable={deliverable}
                    members={members}
                    canEdit={canEdit}
                    onStatusChange={onStatusChange}
                  />
                ))}
              </CollapsibleContent>
            </div>
          </Collapsible>
        );
      })}
    </div>
  );
}
