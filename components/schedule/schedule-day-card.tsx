"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { PhaseTag } from "@/components/shared/phase-tag";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon, Clock01Icon, Sun01Icon, Moon02Icon, PackageDeliveredIcon } from "@hugeicons/core-free-icons";
import type { DailySchedule, Phase } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ScheduleDayCardProps {
  schedule: DailySchedule;
  phase: Phase | undefined;
  isCurrentDay: boolean;
}

/**
 * Formats a date string like "2024-01-15" into "Jan 15".
 */
function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Truncates text to a given length, appending ellipsis if needed.
 */
function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "...";
}

export function ScheduleDayCard({
  schedule,
  phase,
  isCurrentDay,
}: ScheduleDayCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const phaseColor = phase?.color ?? "#6b7280";
  const formattedDate = formatDate(schedule.date);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card
        className={cn(
          "group/day-card relative transition-colors duration-150",
          isCurrentDay && "ring-2 ring-primary"
        )}
        size="sm"
      >
        {/* Phase color accent — left border */}
        <div
          className="absolute inset-y-0 left-0 w-1 rounded-l-sm"
          style={{ backgroundColor: phaseColor }}
        />

        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
          >
            <CardContent className="space-y-2.5 pl-5">
              {/* Top row: day badge + date + expand indicator */}
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={isCurrentDay ? "default" : "secondary"}
                    className="text-[10px] tabular-nums"
                  >
                    Day {schedule.day}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {formattedDate}
                  </span>
                </div>
                <HugeiconsIcon
                  icon={isOpen ? ArrowUp01Icon : ArrowDown01Icon}
                  strokeWidth={2}
                  className="size-3 text-muted-foreground opacity-0 transition-opacity duration-100 group-hover/day-card:opacity-100"
                />
              </div>

              {/* Phase tag */}
              <PhaseTag name={schedule.phase} color={phaseColor} />

              {/* Collapsed preview: short summaries */}
              {!isOpen && (
                <div className="space-y-1.5">
                  <div className="flex items-start gap-1.5">
                    <HugeiconsIcon
                      icon={Sun01Icon}
                      strokeWidth={1.5}
                      className="mt-0.5 size-3 shrink-0 text-muted-foreground/60"
                    />
                    <p className="text-[11px] leading-snug text-muted-foreground">
                      {truncate(schedule.morningBlock, 60)}
                    </p>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <HugeiconsIcon
                      icon={Moon02Icon}
                      strokeWidth={1.5}
                      className="mt-0.5 size-3 shrink-0 text-muted-foreground/60"
                    />
                    <p className="text-[11px] leading-snug text-muted-foreground">
                      {truncate(schedule.afternoonBlock, 60)}
                    </p>
                  </div>
                </div>
              )}

              {/* Hours badge at the bottom */}
              <div className="flex items-center gap-1 pt-0.5">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  strokeWidth={1.5}
                  className="size-3 text-muted-foreground/60"
                />
                <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
                  {schedule.totalHours}h
                </span>
              </div>
            </CardContent>
          </button>
        </CollapsibleTrigger>

        {/* Expanded content */}
        <CollapsibleContent>
          <CardContent className="space-y-3 border-t border-border pl-5 pt-3">
            {/* Morning block */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={Sun01Icon}
                  strokeWidth={1.5}
                  className="size-3 text-muted-foreground/60"
                />
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Morning
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-foreground/80">
                {schedule.morningBlock}
              </p>
            </div>

            {/* Afternoon block */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={Moon02Icon}
                  strokeWidth={1.5}
                  className="size-3 text-muted-foreground/60"
                />
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Afternoon
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-foreground/80">
                {schedule.afternoonBlock}
              </p>
            </div>

            {/* Deliverables */}
            {schedule.deliverables && (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={PackageDeliveredIcon}
                    strokeWidth={1.5}
                    className="size-3 text-muted-foreground/60"
                  />
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Deliverables
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-foreground/80">
                  {schedule.deliverables}
                </p>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export type { ScheduleDayCardProps };
