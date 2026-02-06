"use client";

import { cn } from "@/lib/utils";

interface TimelineDayHeaderProps {
  totalDays: number;
  currentDay: number | null;
}

export function TimelineDayHeader({
  totalDays,
  currentDay,
}: TimelineDayHeaderProps) {
  return (
    <div className="flex">
      {/* Spacer matching phase label column */}
      <div className="w-[180px] shrink-0 border-b border-r border-border px-3 py-2">
        <span className="text-xs font-medium text-muted-foreground">Phase</span>
      </div>

      {/* Day columns */}
      <div className="flex flex-1">
        {Array.from({ length: totalDays }, (_, i) => {
          const day = i + 1;
          const isToday = day === currentDay;
          return (
            <div
              key={day}
              className={cn(
                "flex min-w-[64px] flex-1 flex-col items-center border-b border-r border-border px-1 py-2",
                isToday && "bg-primary/5"
              )}
            >
              <span
                className={cn(
                  "text-xs font-medium",
                  isToday ? "text-primary" : "text-muted-foreground"
                )}
              >
                Day {day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type { TimelineDayHeaderProps };
