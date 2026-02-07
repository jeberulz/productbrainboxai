"use client";

import { useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Task01Icon,
  Activity01Icon,
  PackageDeliveredIcon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Task, Deliverable } from "@/lib/types";

interface DashboardStatsProps {
  tasks: Task[];
  deliverables: Deliverable[];
}

interface StatCard {
  label: string;
  value: number;
  subtitle: string;
  icon: IconSvgElement;
  iconClassName: string;
}

export function DashboardStats({ tasks, deliverables }: DashboardStatsProps) {
  const stats = useMemo((): StatCard[] => {
    const totalTasks = tasks.length;
    const cancelledTasks = tasks.filter(
      (t) => t.status === "cancelled"
    ).length;
    const activeTasks = totalTasks - cancelledTasks;
    const completedTasks = tasks.filter((t) => t.status === "done").length;
    const completedTaskPercent =
      activeTasks > 0 ? Math.round((completedTasks / activeTasks) * 100) : 0;

    const inProgressTasks = tasks.filter(
      (t) => t.status === "in_progress"
    ).length;

    const totalDeliverables = deliverables.length;
    const completedDeliverables = deliverables.filter(
      (d) => d.status === "complete"
    ).length;
    const completedDelPercent =
      totalDeliverables > 0
        ? Math.round((completedDeliverables / totalDeliverables) * 100)
        : 0;

    const totalHours = tasks.reduce((sum, t) => sum + t.estimatedHours, 0);
    const remainingHours = tasks
      .filter((t) => t.status !== "done" && t.status !== "cancelled")
      .reduce((sum, t) => sum + t.estimatedHours, 0);
    const actualHours = tasks.reduce(
      (sum, t) => sum + (t.actualHours ?? 0),
      0
    );
    const completedHours = totalHours - remainingHours;
    const hoursSubtitle =
      actualHours > 0
        ? `${actualHours}h logged of ${totalHours}h`
        : completedHours > 0
          ? `${completedHours}h done of ${totalHours}h`
          : `of ${totalHours}h estimated`;

    return [
      {
        label: "Total Tasks",
        value: totalTasks,
        subtitle: `${completedTaskPercent}% completed`,
        icon: Task01Icon,
        iconClassName:
          "text-blue-500 bg-blue-500/10 dark:text-blue-400 dark:bg-blue-400/15",
      },
      {
        label: "In Progress",
        value: inProgressTasks,
        subtitle: `${activeTasks - completedTasks - inProgressTasks} remaining`,
        icon: Activity01Icon,
        iconClassName:
          "text-amber-500 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-400/15",
      },
      {
        label: "Deliverables",
        value: totalDeliverables,
        subtitle: `${completedDelPercent}% completed`,
        icon: PackageDeliveredIcon,
        iconClassName:
          "text-purple-500 bg-purple-500/10 dark:text-purple-400 dark:bg-purple-400/15",
      },
      {
        label: "Hours",
        value: remainingHours,
        subtitle: hoursSubtitle,
        icon: Clock01Icon,
        iconClassName:
          "text-emerald-500 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-400/15",
      },
    ];
  }, [tasks, deliverables]);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-0">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
            <div
              className={`flex size-8 items-center justify-center rounded-md ${stat.iconClassName}`}
            >
              <HugeiconsIcon
                icon={stat.icon}
                size={16}
                strokeWidth={2}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight">
              {stat.value}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {stat.subtitle}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
