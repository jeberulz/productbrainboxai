import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type MemberRole = "owner" | "collaborator" | "viewer";

interface RoleBadgeProps {
  role: MemberRole;
}

const roleConfig: Record<MemberRole, { label: string; className: string }> = {
  owner: {
    label: "Owner",
    className:
      "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-400",
  },
  collaborator: {
    label: "Collaborator",
    className:
      "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-400/15 dark:text-blue-400",
  },
  viewer: {
    label: "Viewer",
    className: "bg-muted/60 text-muted-foreground border-muted-foreground/20",
  },
};

export function RoleBadge({ role }: RoleBadgeProps) {
  const config = roleConfig[role];

  return (
    <Badge
      variant="outline"
      className={cn("text-[11px] font-medium", config.className)}
    >
      {config.label}
    </Badge>
  );
}

export type { MemberRole, RoleBadgeProps };
