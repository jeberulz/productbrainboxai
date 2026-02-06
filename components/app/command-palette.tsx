"use client";

import { useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardSquare01Icon,
  Task01Icon,
  KanbanIcon,
  TimelineIcon,
  PackageDeliveredIcon,
  Search01Icon,
  Calendar03Icon,
  Settings01Icon,
  Folder01Icon,
  Add01Icon,
} from "@hugeicons/core-free-icons";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateTask?: () => void;
}

interface NavigationItem {
  label: string;
  getHref: (projectSlug: string) => string;
  icon: typeof DashboardSquare01Icon;
  shortcut?: string;
  requiresProject: boolean;
}

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    getHref: (slug) => `/${slug}`,
    icon: DashboardSquare01Icon,
    requiresProject: true,
  },
  {
    label: "Tasks",
    getHref: (slug) => `/${slug}/tasks`,
    icon: Task01Icon,
    shortcut: "l",
    requiresProject: true,
  },
  {
    label: "Board",
    getHref: (slug) => `/${slug}/board`,
    icon: KanbanIcon,
    shortcut: "b",
    requiresProject: true,
  },
  {
    label: "Timeline",
    getHref: (slug) => `/${slug}/timeline`,
    icon: TimelineIcon,
    shortcut: "t",
    requiresProject: true,
  },
  {
    label: "Deliverables",
    getHref: (slug) => `/${slug}/deliverables`,
    icon: PackageDeliveredIcon,
    requiresProject: true,
  },
  {
    label: "Research",
    getHref: (slug) => `/${slug}/research`,
    icon: Search01Icon,
    requiresProject: true,
  },
  {
    label: "Schedule",
    getHref: (slug) => `/${slug}/schedule`,
    icon: Calendar03Icon,
    requiresProject: true,
  },
  {
    label: "Settings",
    getHref: (slug) => `/${slug}/settings`,
    icon: Settings01Icon,
    requiresProject: true,
  },
  {
    label: "All Projects",
    getHref: () => "/projects",
    icon: Folder01Icon,
    requiresProject: false,
  },
];

export function CommandPalette({
  open,
  onOpenChange,
  onCreateTask,
}: CommandPaletteProps) {
  const router = useRouter();
  const params = useParams<{ projectSlug: string }>();
  const projectSlug = params?.projectSlug;

  const handleSelect = useCallback(
    (href: string) => {
      router.push(href);
      onOpenChange(false);
    },
    [router, onOpenChange]
  );

  const handleCreateTask = useCallback(() => {
    // Try the prop handler first (if provided by page)
    if (onCreateTask) {
      onCreateTask();
    } else {
      // Otherwise dispatch a custom event that pages can listen to
      window.dispatchEvent(new CustomEvent("command-palette:create-task"));
    }
    onOpenChange(false);
  }, [onCreateTask, onOpenChange]);

  const visibleNavItems = navigationItems.filter(
    (item) => !item.requiresProject || projectSlug
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Go to">
          {visibleNavItems.map((item) => (
            <CommandItem
              key={item.label}
              onSelect={() =>
                handleSelect(item.getHref(projectSlug ?? ""))
              }
            >
              <HugeiconsIcon
                icon={item.icon}
                strokeWidth={2}
                className="size-4"
              />
              <span>{item.label}</span>
              {item.shortcut && (
                <CommandShortcut>{item.shortcut}</CommandShortcut>
              )}
            </CommandItem>
          ))}
        </CommandGroup>

        {projectSlug && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem onSelect={handleCreateTask}>
                <HugeiconsIcon
                  icon={Add01Icon}
                  strokeWidth={2}
                  className="size-4"
                />
                <span>Create Task</span>
                <CommandShortcut>c</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
