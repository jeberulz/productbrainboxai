"use client";

import { useMemo } from "react";
import { ScheduleDayCard } from "@/components/schedule/schedule-day-card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import type { DailySchedule, Phase } from "@/lib/types";

interface ScheduleViewProps {
  schedule: DailySchedule[];
  phases: Phase[];
}

export function ScheduleView({ schedule, phases }: ScheduleViewProps) {
  // Sort schedule by day number
  const sortedSchedule = useMemo(
    () => [...schedule].sort((a, b) => a.day - b.day),
    [schedule]
  );

  // Split into week 1 (days 1-7) and week 2 (days 8-14)
  const week1 = useMemo(
    () => sortedSchedule.filter((s) => s.day <= 7),
    [sortedSchedule]
  );
  const week2 = useMemo(
    () => sortedSchedule.filter((s) => s.day > 7),
    [sortedSchedule]
  );

  // Build a lookup map: phase name -> Phase object
  const phaseByName = useMemo(() => {
    const map = new Map<string, Phase>();
    for (const p of phases) {
      map.set(p.name, p);
    }
    return map;
  }, [phases]);

  // Also build a lookup by day range for fallback matching
  const phaseByDay = useMemo(() => {
    return (day: number): Phase | undefined => {
      return phases.find((p) => day >= p.startDay && day <= p.endDay);
    };
  }, [phases]);

  /**
   * Resolve the phase for a schedule entry. Try by name first, then by day
   * range as a fallback.
   */
  const getPhase = (entry: DailySchedule): Phase | undefined => {
    return phaseByName.get(entry.phase) ?? phaseByDay(entry.day);
  };

  // Total hours across the sprint
  const totalHours = useMemo(
    () => sortedSchedule.reduce((sum, s) => sum + s.totalHours, 0),
    [sortedSchedule]
  );

  // Current day is day 1 (can be made configurable later)
  const currentDay = 1;

  return (
    <ScrollArea className="flex-1">
      <div className="space-y-6 px-6 py-5">
        {/* Sprint summary */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <HugeiconsIcon
              icon={Clock01Icon}
              strokeWidth={1.5}
              className="size-3.5"
            />
            <span className="text-xs font-medium tabular-nums">
              {totalHours}h total
            </span>
          </div>
          <span className="text-xs text-muted-foreground/50">
            {sortedSchedule.length} days planned
          </span>
        </div>

        {/* Week 1 */}
        {week1.length > 0 && (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="outline" className="text-[10px]">
                Week 1
              </Badge>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-7">
              {week1.map((entry) => (
                <ScheduleDayCard
                  key={entry._id}
                  schedule={entry}
                  phase={getPhase(entry)}
                  isCurrentDay={entry.day === currentDay}
                />
              ))}
            </div>
          </section>
        )}

        {/* Week 2 */}
        {week2.length > 0 && (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="outline" className="text-[10px]">
                Week 2
              </Badge>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-7">
              {week2.map((entry) => (
                <ScheduleDayCard
                  key={entry._id}
                  schedule={entry}
                  phase={getPhase(entry)}
                  isCurrentDay={entry.day === currentDay}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </ScrollArea>
  );
}

export type { ScheduleViewProps };
