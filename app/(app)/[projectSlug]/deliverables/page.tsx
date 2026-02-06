"use client";

import { useState, useMemo, useCallback } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { DeliverableList } from "@/components/deliverables/deliverable-list";
import {
  DeliverableFilters,
  type DeliverableFiltersState,
} from "@/components/deliverables/deliverable-filters";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PackageDeliveredIcon } from "@hugeicons/core-free-icons";
import type { Deliverable, DeliverableStatus } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

export default function DeliverablesPage() {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;

  // Data hooks
  const { project, phases, members, isLoading: projectLoading } =
    useProject(projectSlug);
  const { user } = useCurrentUser();
  const { canEdit } = usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  // Deliverables query -- skip until we have a project
  const deliverables = useQuery(
    api.deliverables.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as Deliverable[] | undefined;

  // Mutations
  const updateStatus = useMutation(api.deliverables.updateStatus);

  // UI state
  const [filters, setFilters] = useState<DeliverableFiltersState>({
    statuses: [],
    phaseId: null,
  });

  // Filter deliverables
  const filteredDeliverables = useMemo(() => {
    if (!deliverables) return [];

    return deliverables.filter((deliverable) => {
      // Status filter
      if (
        filters.statuses.length > 0 &&
        !filters.statuses.includes(deliverable.status)
      ) {
        return false;
      }

      // Phase filter
      if (filters.phaseId && deliverable.phaseId !== filters.phaseId) {
        return false;
      }

      return true;
    });
  }, [deliverables, filters]);

  // Handlers
  const handleStatusChange = useCallback(
    async (id: Id<"deliverables">, status: DeliverableStatus) => {
      try {
        await updateStatus({ id, status });
      } catch {
        toast.error("Failed to update deliverable status");
      }
    },
    [updateStatus]
  );

  // Overall progress stats
  const stats = useMemo(() => {
    if (!deliverables) return { total: 0, complete: 0, percent: 0 };
    const total = deliverables.length;
    const complete = deliverables.filter((d) => d.status === "complete").length;
    const percent = total > 0 ? Math.round((complete / total) * 100) : 0;
    return { total, complete, percent };
  }, [deliverables]);

  // Combined loading check
  const isLoading =
    projectLoading ||
    (project !== null && project !== undefined && deliverables === undefined);

  if (isLoading) {
    return <PageSkeleton variant="list" />;
  }

  if (!project || !phases) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-muted-foreground">Project not found</p>
      </div>
    );
  }

  return (
    <div className="-m-6 flex h-[calc(100vh-(--spacing(14)))] flex-col">
      {/* Page header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Deliverables
          </h1>
          <p className="text-xs text-muted-foreground">
            {filteredDeliverables.length} deliverable
            {filteredDeliverables.length !== 1 ? "s" : ""}
            {deliverables &&
              filteredDeliverables.length !== deliverables.length && (
                <span> (filtered from {deliverables.length})</span>
              )}
            {stats.total > 0 && (
              <span className="ml-2 text-muted-foreground/60">
                {stats.complete}/{stats.total} complete ({stats.percent}%)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Filters bar */}
      <div className="border-b border-border px-4 py-2">
        <DeliverableFilters
          filters={filters}
          onFiltersChange={setFilters}
          phases={phases}
        />
      </div>

      {/* Column headers */}
      <div className="flex items-center border-b border-border bg-muted/30 px-4 py-1.5">
        {/* Status checkbox column */}
        <div className="w-8 shrink-0" />

        {/* Name */}
        <div className="min-w-0 flex-1 px-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Name
          </span>
        </div>

        {/* Format */}
        <div className="hidden w-24 shrink-0 md:block">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Format
          </span>
        </div>

        {/* Status */}
        <div className="w-28 shrink-0">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Status
          </span>
        </div>

        {/* Day due */}
        <div className="w-16 shrink-0 text-right">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Due
          </span>
        </div>

        {/* Assignee */}
        <div className="hidden w-20 shrink-0 text-right lg:block">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Assignee
          </span>
        </div>
      </div>

      {/* Deliverable list */}
      {filteredDeliverables.length === 0 ? (
        <div className="flex-1">
          <EmptyState
            icon={PackageDeliveredIcon}
            title={
              deliverables && deliverables.length > 0
                ? "No deliverables match filters"
                : "No deliverables yet"
            }
            description={
              deliverables && deliverables.length > 0
                ? "Try adjusting your filters to see more deliverables."
                : "Deliverables will appear here as tasks and phases are set up."
            }
          />
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <DeliverableList
            deliverables={filteredDeliverables}
            phases={phases}
            members={members ?? []}
            canEdit={canEdit}
            onStatusChange={handleStatusChange}
          />
        </ScrollArea>
      )}
    </div>
  );
}
