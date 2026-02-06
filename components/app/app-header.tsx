"use client";

import { usePathname, useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ViewSwitcher } from "@/components/app/view-switcher";
import { ProjectActions } from "@/components/app/project-actions";
import { NotificationBell } from "@/components/notifications/notification-bell";

interface ConvexProject {
  _id: string;
  name: string;
  slug: string;
  status: string;
}

const sectionLabels: Record<string, string> = {
  tasks: "Tasks",
  board: "Board",
  timeline: "Timeline",
  deliverables: "Deliverables",
  research: "Research",
  schedule: "Schedule",
  settings: "Settings",
};

export function AppHeader() {
  const pathname = usePathname();
  const params = useParams();
  const projectSlug = params?.projectSlug as string | undefined;

  const project = useQuery(
    api.projects.getBySlug,
    projectSlug ? { slug: projectSlug } : "skip"
  ) as ConvexProject | null | undefined;

  const segments = pathname.split("/").filter(Boolean);

  // Determine the current section from the URL
  // URL pattern: /[projectSlug]/[section]
  const currentSection = projectSlug && segments.length >= 2 ? segments[segments.length - 1] : null;
  const sectionLabel = currentSection ? sectionLabels[currentSection] ?? null : null;

  // Show view switcher on tasks, board, and timeline pages
  const showViewSwitcher = currentSection === "tasks" || currentSection === "board" || currentSection === "timeline";

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 !h-4" />

      <Breadcrumb className="flex-1">
        <BreadcrumbList>
          {projectSlug && project && (
            <BreadcrumbItem>
              {sectionLabel ? (
                <BreadcrumbLink asChild>
                  <Link href={`/${projectSlug}`}>{project.name}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{project.name}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          )}
          {projectSlug && !project && project !== null && (
            <BreadcrumbItem>
              <BreadcrumbPage className="text-muted-foreground">
                Loading...
              </BreadcrumbPage>
            </BreadcrumbItem>
          )}
          {sectionLabel && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{sectionLabel}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
          {!projectSlug && segments.length > 0 && (
            <BreadcrumbItem>
              <BreadcrumbPage className="capitalize">
                {segments[segments.length - 1]}
              </BreadcrumbPage>
            </BreadcrumbItem>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-2">
        {showViewSwitcher && <ViewSwitcher />}

        {/* Project Actions: avatars + share button */}
        {projectSlug && <ProjectActions projectSlug={projectSlug} />}

        <NotificationBell />
      </div>
    </header>
  );
}
