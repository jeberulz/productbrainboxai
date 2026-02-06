"use client";

export function TaskListHeader() {
  return (
    <div className="flex items-center border-b border-border bg-muted/30 px-4 py-1.5">
      {/* Status checkbox column */}
      <div className="w-8 shrink-0" />

      {/* Identifier */}
      <div className="w-16 shrink-0">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          ID
        </span>
      </div>

      {/* Priority */}
      <div className="w-8 shrink-0">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Pri
        </span>
      </div>

      {/* Title — flexible */}
      <div className="min-w-0 flex-1 px-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Title
        </span>
      </div>

      {/* Phase */}
      <div className="hidden w-28 shrink-0 md:block">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Phase
        </span>
      </div>

      {/* Hours */}
      <div className="w-12 shrink-0 text-right">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Hours
        </span>
      </div>
    </div>
  );
}
