"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ProjectCard } from "@/components/projects/project-card";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Folder01Icon } from "@hugeicons/core-free-icons";
import type { Project, ProjectStatus } from "@/lib/types";

type FilterValue = "all" | ProjectStatus;

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

export default function ProjectsPage() {
  const { isLoading: userLoading } = useCurrentUser();
  const projects = useQuery(api.projects.getAll) as Project[] | undefined;
  const isLoading = userLoading || projects === undefined;

  const [statusFilter, setStatusFilter] = useState<FilterValue>("all");
  const [createOpen, setCreateOpen] = useState(false);

  // Filter projects by status
  const filteredProjects = useMemo(() => {
    if (!projects) return [];

    if (statusFilter === "all") {
      // Default: show non-archived projects
      return projects.filter((p) => p.status !== "archived");
    }

    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  // Sort: most recently updated first
  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((a, b) => b.updatedAt - a.updatedAt);
  }, [filteredProjects]);

  if (isLoading) {
    return <PageSkeleton />;
  }

  const totalCount = projects?.length ?? 0;

  return (
    <div className="-m-6 flex h-[calc(100vh-(--spacing(14)))] flex-col">
      {/* Page header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Projects
          </h1>
          <Badge variant="secondary" className="tabular-nums">
            {totalCount}
          </Badge>
        </div>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => setCreateOpen(true)}
        >
          <HugeiconsIcon
            icon={Add01Icon}
            strokeWidth={2}
            className="size-3.5"
          />
          <span>New Project</span>
        </Button>
      </div>

      {/* Status filter tabs */}
      <div className="border-b border-border px-6 py-2">
        <Tabs
          value={statusFilter}
          onValueChange={(val) => setStatusFilter(val as FilterValue)}
        >
          <TabsList variant="line">
            {FILTER_OPTIONS.map((option) => (
              <TabsTrigger key={option.value} value={option.value}>
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {sortedProjects.length === 0 ? (
          <EmptyState
            icon={Folder01Icon}
            title={
              totalCount > 0 ? "No projects match this filter" : "No projects yet"
            }
            description={
              totalCount > 0
                ? "Try selecting a different status filter."
                : "Create your first project to get started."
            }
            action={
              totalCount === 0
                ? {
                    label: "Create Project",
                    onClick: () => setCreateOpen(true),
                  }
                : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedProjects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </div>

      {/* Create project dialog */}
      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
