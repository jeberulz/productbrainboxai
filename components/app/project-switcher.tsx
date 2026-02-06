"use client";

import { useQuery } from "convex/react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Folder01Icon, Add01Icon } from "@hugeicons/core-free-icons";

interface Project {
  _id: string;
  name: string;
  slug: string;
  status: "active" | "completed" | "archived";
}

const statusColors: Record<string, string> = {
  active: "bg-primary",
  completed: "bg-blue-500",
  archived: "bg-muted-foreground",
};

export function ProjectSwitcher() {
  const projects = useQuery(api.projects.getAll) as Project[] | undefined;
  const params = useParams();
  const router = useRouter();
  const currentSlug = params?.projectSlug as string | undefined;

  const currentProject = projects?.find((p) => p.slug === currentSlug);
  const displayName = currentProject?.name ?? "Select Project";

  function handleSelectProject(slug: string) {
    router.push(`/${slug}`);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          tooltip="Switch project"
        >
          <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} className="size-3.5" />
          </div>
          <div className="grid flex-1 text-left text-xs leading-tight">
            <span className="truncate font-medium">{displayName}</span>
            {currentProject && (
              <span className="truncate text-[10px] text-muted-foreground capitalize">
                {currentProject.status}
              </span>
            )}
          </div>
          <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="ml-auto size-4" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56"
        align="start"
        sideOffset={4}
      >
        <DropdownMenuLabel>Projects</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {projects === undefined ? (
          <div className="px-2 py-4 text-center text-xs text-muted-foreground">
            Loading...
          </div>
        ) : projects.length === 0 ? (
          <div className="px-2 py-4 text-center text-xs text-muted-foreground">
            No projects yet
          </div>
        ) : (
          projects.map((project) => (
            <DropdownMenuItem
              key={project._id}
              onClick={() => handleSelectProject(project.slug)}
              className="gap-2"
            >
              <span
                className={`size-2 shrink-0 rounded-full ${statusColors[project.status] ?? "bg-muted-foreground"}`}
              />
              <span className="truncate">{project.name}</span>
              {project.slug === currentSlug && (
                <span className="ml-auto text-[10px] text-primary">Current</span>
              )}
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/projects")}
          className="gap-2"
        >
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
          <span>All Projects</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
