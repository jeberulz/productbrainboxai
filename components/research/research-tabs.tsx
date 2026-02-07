"use client";

import { useMemo } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmptyState } from "@/components/shared/empty-state";
import { CompetitorCard } from "@/components/research/competitor-card";
import { HeuristicCard } from "@/components/research/heuristic-card";
import { PersonaCard } from "@/components/research/persona-card";
import { ReferenceCard } from "@/components/research/reference-card";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  UserGroupIcon,
  CheckListIcon,
} from "@hugeicons/core-free-icons";
import type { Research, ResearchCategory } from "@/lib/types";

interface ResearchTabsProps {
  entries: Research[];
  canEdit: boolean;
  onCreateClick: (category: ResearchCategory) => void;
  onSelectEntry: (entry: Research) => void;
}

interface TabConfig {
  value: ResearchCategory;
  label: string;
  emptyTitle: string;
  emptyDescription: string;
  icon: typeof Search01Icon;
}

const TAB_CONFIG: TabConfig[] = [
  {
    value: "competitor",
    label: "Competitors",
    emptyTitle: "No competitors yet",
    emptyDescription:
      "Add competitor analysis entries to track the competitive landscape.",
    icon: Search01Icon,
  },
  {
    value: "heuristic",
    label: "Heuristics",
    emptyTitle: "No heuristics yet",
    emptyDescription:
      "Add heuristic evaluation entries to assess usability standards.",
    icon: CheckListIcon,
  },
  {
    value: "persona",
    label: "Personas",
    emptyTitle: "No personas yet",
    emptyDescription:
      "Add persona entries to define your target user segments.",
    icon: UserGroupIcon,
  },
  {
    value: "reference",
    label: "References",
    emptyTitle: "No references yet",
    emptyDescription:
      "Add reference materials, links, and notes to support your research.",
    icon: Search01Icon,
  },
];

function getEntriesByCategory(
  entries: Research[],
  category: ResearchCategory
): Research[] {
  // For references, include both "reference" and "note" categories
  if (category === "reference") {
    return entries
      .filter((e) => e.category === "reference" || e.category === "note")
      .sort((a, b) => a.order - b.order);
  }
  return entries
    .filter((e) => e.category === category)
    .sort((a, b) => a.order - b.order);
}

function renderCard(
  entry: Research,
  canEdit: boolean,
  onSelect: (entry: Research) => void
) {
  const handleClick = () => onSelect(entry);

  switch (entry.category) {
    case "competitor":
      return (
        <CompetitorCard
          key={entry._id}
          entry={entry}
          canEdit={canEdit}
          onClick={handleClick}
        />
      );
    case "heuristic":
      return (
        <HeuristicCard
          key={entry._id}
          entry={entry}
          canEdit={canEdit}
          onClick={handleClick}
        />
      );
    case "persona":
      return (
        <PersonaCard
          key={entry._id}
          entry={entry}
          canEdit={canEdit}
          onClick={handleClick}
        />
      );
    case "reference":
    case "note":
      return (
        <ReferenceCard
          key={entry._id}
          entry={entry}
          canEdit={canEdit}
          onClick={handleClick}
        />
      );
    default:
      return null;
  }
}

export function ResearchTabs({
  entries,
  canEdit,
  onCreateClick,
  onSelectEntry,
}: ResearchTabsProps) {
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tab of TAB_CONFIG) {
      counts[tab.value] = getEntriesByCategory(entries, tab.value).length;
    }
    return counts;
  }, [entries]);

  return (
    <Tabs defaultValue="competitor" className="flex-1">
      <div className="border-b border-border px-6">
        <TabsList variant="line">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              <HugeiconsIcon
                icon={tab.icon}
                strokeWidth={2}
                className="size-3.5"
              />
              <span>{tab.label}</span>
              <span className="ml-1 text-muted-foreground">
                {categoryCounts[tab.value]}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {TAB_CONFIG.map((tab) => {
        const tabEntries = getEntriesByCategory(entries, tab.value);

        return (
          <TabsContent key={tab.value} value={tab.value} className="flex-1">
            {tabEntries.length === 0 ? (
              <EmptyState
                icon={tab.icon}
                title={tab.emptyTitle}
                description={tab.emptyDescription}
                action={
                  canEdit
                    ? {
                        label: `Add ${tab.label.slice(0, -1)}`,
                        onClick: () => onCreateClick(tab.value),
                      }
                    : undefined
                }
              />
            ) : (
              <ScrollArea className="h-[calc(100vh-14rem)]">
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
                  {tabEntries.map((entry) =>
                    renderCard(entry, canEdit, onSelectEntry)
                  )}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

export { getEntriesByCategory };
