"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ScheduleView } from "@/components/schedule/schedule-view";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { differenceInCalendarDays, parseISO } from "date-fns";
import type { DailySchedule } from "@/lib/types";

export default function SchedulePage() {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;

  // Data hooks
  const { project, phases, members, isLoading: projectLoading } =
    useProject(projectSlug);
  const { user } = useCurrentUser();
  usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  // Daily schedule query — skip until we have a project
  const schedule = useQuery(
    api.dailySchedule.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as DailySchedule[] | undefined;

  // Loading state
  const isLoading = projectLoading || schedule === undefined;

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
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted/50">
            <HugeiconsIcon
              icon={Calendar03Icon}
              strokeWidth={1.5}
              className="size-4 text-muted-foreground"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Schedule
            </h1>
            <p className="text-xs text-muted-foreground">
              {project.sprintDuration
                ? `${project.sprintDuration}-Day Sprint`
                : `${differenceInCalendarDays(parseISO(project.endDate), parseISO(project.startDate))}-Day Sprint`}
            </p>
          </div>
        </div>
      </div>

      {/* Schedule content */}
      {!schedule || schedule.length === 0 ? (
        <div className="flex-1">
          <EmptyState
            icon={Calendar03Icon}
            title="No schedule yet"
            description="The daily schedule for this sprint has not been set up yet. Generate a plan or seed data to populate the schedule."
          />
        </div>
      ) : (
        <ScheduleView schedule={schedule} phases={phases} />
      )}
    </div>
  );
}
