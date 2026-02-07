"use client";

import { useState, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import {
  ResearchTabs,
  getEntriesByCategory,
} from "@/components/research/research-tabs";
import { CreateResearchDialog } from "@/components/research/create-research-dialog";
import { ResearchDetailPanel } from "@/components/research/research-detail-panel";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import type { Research, ResearchCategory } from "@/lib/types";

export default function ResearchPage() {
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params.projectSlug;

  // Data hooks
  const { project, members, isLoading: projectLoading } =
    useProject(projectSlug);
  const { user } = useCurrentUser();
  const { canEdit, canComment, isOwner } = usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  // Research query -- skip until we have a project
  const research = useQuery(
    api.research.getByProject,
    project?._id ? { projectId: project._id } : "skip"
  ) as Research[] | undefined;

  // UI state
  const [createOpen, setCreateOpen] = useState(false);
  const [defaultCategory, setDefaultCategory] =
    useState<ResearchCategory>("competitor");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Keep selected entry in sync with live data from Convex
  const liveSelectedEntry = useMemo(() => {
    if (!selectedEntryId || !research) return null;
    return research.find((e) => e._id === selectedEntryId) ?? null;
  }, [selectedEntryId, research]);

  // Get all entries in the same category as the selected entry (for j/k nav)
  const categoryEntries = useMemo(() => {
    if (!liveSelectedEntry || !research) return [];
    const category =
      liveSelectedEntry.category === "note"
        ? "reference"
        : liveSelectedEntry.category;
    return getEntriesByCategory(research, category as ResearchCategory);
  }, [liveSelectedEntry, research]);

  const handleCreateClick = useCallback((category: ResearchCategory) => {
    setDefaultCategory(category);
    setCreateOpen(true);
  }, []);

  const handleAddClick = useCallback(() => {
    setDefaultCategory("competitor");
    setCreateOpen(true);
  }, []);

  const handleSelectEntry = useCallback((entry: Research) => {
    setSelectedEntryId(entry._id);
    setDetailOpen(true);
  }, []);

  const handleNavigate = useCallback((entry: Research) => {
    setSelectedEntryId(entry._id);
  }, []);

  const handleDetailClose = useCallback((open: boolean) => {
    setDetailOpen(open);
    if (!open) {
      setSelectedEntryId(null);
    }
  }, []);

  // Loading state
  const isLoading = projectLoading || research === undefined;

  if (isLoading) {
    return <PageSkeleton variant="board" />;
  }

  if (!project) {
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
              icon={Search01Icon}
              strokeWidth={1.5}
              className="size-4 text-muted-foreground"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Research Hub
            </h1>
            <p className="text-xs text-muted-foreground">
              {research.length} entr{research.length !== 1 ? "ies" : "y"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              size="sm"
              className="gap-1.5"
              onClick={handleAddClick}
            >
              <HugeiconsIcon
                icon={Add01Icon}
                strokeWidth={2}
                className="size-3.5"
              />
              <span>Add Research</span>
            </Button>
          )}
        </div>
      </div>

      {/* Tabbed content */}
      <ResearchTabs
        entries={research}
        canEdit={canEdit}
        onCreateClick={handleCreateClick}
        onSelectEntry={handleSelectEntry}
      />

      {/* Create research dialog */}
      <CreateResearchDialog
        projectId={project._id}
        existingEntryCount={research.length}
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultCategory={defaultCategory}
      />

      {/* Detail panel */}
      <ResearchDetailPanel
        entry={liveSelectedEntry}
        entries={categoryEntries}
        open={detailOpen}
        onOpenChange={handleDetailClose}
        onNavigate={handleNavigate}
        isOwner={isOwner}
        canComment={canComment}
      />
    </div>
  );
}
