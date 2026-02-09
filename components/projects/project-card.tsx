"use client";

import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Project, ProjectStatus } from "@/lib/types";
import { stripMarkdown } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
}

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  active: {
    label: "Active",
    className: "bg-primary/10 text-primary border-primary/20",
  },
  completed: {
    label: "Completed",
    className: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  archived: {
    label: "Archived",
    className: "bg-muted text-muted-foreground border-border",
  },
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProjectCard({ project }: ProjectCardProps) {
  const router = useRouter();
  const statusConfig = STATUS_CONFIG[project.status];

  return (
    <Card
      className="cursor-pointer transition-all duration-150 hover:ring-foreground/20"
      onClick={() => router.push(`/${project.slug}`)}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-semibold">{project.name}</CardTitle>
          <Badge variant="outline" className={statusConfig.className}>
            {statusConfig.label}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">
          {stripMarkdown(project.description)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <HugeiconsIcon
            icon={Calendar03Icon}
            strokeWidth={1.5}
            className="size-3.5"
          />
          <span>
            {formatDate(project.startDate)} &ndash;{" "}
            {formatDate(project.endDate)}
          </span>
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <span className="text-xs text-muted-foreground">
          Created{" "}
          {new Date(project.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground transition-colors group-hover/card:text-foreground">
          <span>Open</span>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={1.5}
            className="size-3.5"
          />
        </div>
      </CardFooter>
    </Card>
  );
}

export { STATUS_CONFIG };
