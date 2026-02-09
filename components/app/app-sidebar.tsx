"use client";

import { usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { useTheme } from "@/components/providers/theme-provider";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { ProjectSwitcher } from "@/components/app/project-switcher";
import { UserMenu } from "@/components/app/user-menu";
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
  Sun01Icon,
  Moon01Icon,
} from "@hugeicons/core-free-icons";

interface NavItem {
  label: string;
  href: string;
  icon: typeof DashboardSquare01Icon;
}

function getNavItems(projectSlug: string): NavItem[] {
  return [
    {
      label: "Dashboard",
      href: `/${projectSlug}`,
      icon: DashboardSquare01Icon,
    },
    {
      label: "Tasks",
      href: `/${projectSlug}/tasks`,
      icon: Task01Icon,
    },
    {
      label: "Board",
      href: `/${projectSlug}/board`,
      icon: KanbanIcon,
    },
    {
      label: "Timeline",
      href: `/${projectSlug}/timeline`,
      icon: TimelineIcon,
    },
    {
      label: "Deliverables",
      href: `/${projectSlug}/deliverables`,
      icon: PackageDeliveredIcon,
    },
    {
      label: "Research",
      href: `/${projectSlug}/research`,
      icon: Search01Icon,
    },
    {
      label: "Schedule",
      href: `/${projectSlug}/schedule`,
      icon: Calendar03Icon,
    },
  ];
}

const settingsItem: Omit<NavItem, "href"> & { getHref: (slug: string) => string } = {
  label: "Settings",
  icon: Settings01Icon,
  getHref: (slug: string) => `/${slug}/settings`,
};

function isActiveRoute(pathname: string, href: string): boolean {
  // Exact match for dashboard (the root project page)
  if (href === pathname) return true;

  // For sub-routes, check if the pathname starts with the href
  // But avoid matching /projectSlug against /projectSlug/tasks etc.
  const hrefSegments = href.split("/").filter(Boolean);
  const pathSegments = pathname.split("/").filter(Boolean);

  if (hrefSegments.length === 1) {
    // Dashboard route: only exact match
    return pathSegments.length === 1 && pathSegments[0] === hrefSegments[0];
  }

  return pathname.startsWith(href);
}

export function AppSidebar() {
  const pathname = usePathname();
  const params = useParams();
  const { theme, toggleTheme } = useTheme();
  const projectSlug = params?.projectSlug as string | undefined;

  const navItems = projectSlug ? getNavItems(projectSlug) : [];
  const hasProject = Boolean(projectSlug);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="ProductBrainBox">
              <Link href="/projects">
                <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-xs">
                  PB
                </div>
                <div className="grid flex-1 text-left text-xs leading-tight">
                  <span className="truncate font-semibold">ProductBrainBox</span>
                  <span className="truncate text-[10px] text-muted-foreground">
                    Design Sprint Planner
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {hasProject && (
          <SidebarMenu>
            <SidebarMenuItem>
              <ProjectSwitcher />
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarHeader>

      <SidebarContent>
        {hasProject && (
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const active = isActiveRoute(pathname, item.href);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                      >
                        <Link href={item.href}>
                          <HugeiconsIcon
                            icon={item.icon}
                            strokeWidth={2}
                            className="size-4"
                          />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {hasProject && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>Project</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={isActiveRoute(
                        pathname,
                        settingsItem.getHref(projectSlug as string)
                      )}
                      tooltip={settingsItem.label}
                    >
                      <Link href={settingsItem.getHref(projectSlug as string)}>
                        <HugeiconsIcon
                          icon={settingsItem.icon}
                          strokeWidth={2}
                          className="size-4"
                        />
                        <span>{settingsItem.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        {!hasProject && (
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === "/projects"}
                    tooltip="Projects"
                  >
                    <Link href="/projects">
                      <HugeiconsIcon
                        icon={DashboardSquare01Icon}
                        strokeWidth={2}
                        className="size-4"
                      />
                      <span>All Projects</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/settings"}
              tooltip="Settings"
            >
              <Link href="/settings">
                <HugeiconsIcon
                  icon={Settings01Icon}
                  strokeWidth={2}
                  className="size-4"
                />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={toggleTheme}
              tooltip={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              <HugeiconsIcon
                icon={theme === "dark" ? Sun01Icon : Moon01Icon}
                strokeWidth={2}
                className="size-4"
              />
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
