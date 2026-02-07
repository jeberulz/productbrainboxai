"use client";

import { useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Clock01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import type { Task, Phase } from "@/lib/types";
import type { Id } from "@/convex/_generated/dataModel";

interface TaskDetailFieldsProps {
  task: Task;
  phases: Phase[];
  canEdit: boolean;
  onUpdate: (field: string, value: unknown) => void;
}

interface FieldRowProps {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function FieldRow({ label, icon, children }: FieldRowProps) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <div className="flex w-28 shrink-0 items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export function TaskDetailFields({
  task,
  phases,
  canEdit,
  onUpdate,
}: TaskDetailFieldsProps) {
  const handlePhaseChange = useCallback(
    (phaseId: string) => {
      onUpdate("phaseId", phaseId as Id<"phases">);
    },
    [onUpdate]
  );

  const handleDayChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseInt(e.target.value, 10);
      if (!isNaN(val) && val > 0) {
        onUpdate("day", val);
      }
    },
    [onUpdate]
  );

  const handleHoursChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0) {
        onUpdate("estimatedHours", val);
      }
    },
    [onUpdate]
  );

  const handleToolsChange = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const tools = e.target.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      onUpdate("tools", tools);
    },
    [onUpdate]
  );

  return (
    <div className="flex flex-col border-b border-border px-4 py-3">
      {/* Phase */}
      <FieldRow
        label="Phase"
        icon={
          <span className="size-3.5 rounded-sm bg-muted-foreground/20" />
        }
      >
        <Select
          value={task.phaseId}
          onValueChange={handlePhaseChange}
          disabled={!canEdit}
        >
          <SelectTrigger className="h-7 gap-1.5 border-none bg-transparent px-1.5 shadow-none hover:bg-muted/50 focus-visible:ring-0 dark:bg-transparent dark:hover:bg-muted/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {phases.map((phase) => (
              <SelectItem key={phase._id} value={phase._id}>
                <span className="flex items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: phase.color }}
                  />
                  <span>{phase.name}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldRow>

      {/* Day */}
      <FieldRow
        label="Day"
        icon={
          <HugeiconsIcon
            icon={Calendar03Icon}
            strokeWidth={2}
            className="size-3.5 text-muted-foreground"
          />
        }
      >
        <Input
          type="number"
          min={1}
          max={14}
          value={task.day}
          onChange={handleDayChange}
          disabled={!canEdit}
          className="h-7 w-16 border-none bg-transparent px-1.5 text-xs shadow-none hover:bg-muted/50 focus-visible:ring-0"
        />
      </FieldRow>

      {/* Estimated Hours */}
      <FieldRow
        label="Est. Hours"
        icon={
          <HugeiconsIcon
            icon={Clock01Icon}
            strokeWidth={2}
            className="size-3.5 text-muted-foreground"
          />
        }
      >
        <Input
          type="number"
          min={0.5}
          step={0.5}
          value={task.estimatedHours}
          onChange={handleHoursChange}
          disabled={!canEdit}
          className="h-7 w-16 border-none bg-transparent px-1.5 text-xs shadow-none hover:bg-muted/50 focus-visible:ring-0"
        />
      </FieldRow>

      {/* Tools */}
      <FieldRow
        label="Tools"
        icon={
          <HugeiconsIcon
            icon={Wrench01Icon}
            strokeWidth={2}
            className="size-3.5 text-muted-foreground"
          />
        }
      >
        <Input
          type="text"
          defaultValue={task.tools.join(", ")}
          onBlur={handleToolsChange}
          disabled={!canEdit}
          placeholder="Figma, FigJam..."
          className="h-7 border-none bg-transparent px-1.5 text-xs shadow-none hover:bg-muted/50 focus-visible:ring-0"
        />
      </FieldRow>
    </div>
  );
}
