"use client";

import { useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserGroupIcon,
  UserAdd01Icon,
  ArrowLeft01Icon,
  Alert02Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";
import { MemberList } from "@/components/collaboration/member-list";
import { InviteDialog } from "@/components/collaboration/invite-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { MemberRole } from "@/lib/types";

export default function MembersPage() {
  const params = useParams();
  const projectSlug = params.projectSlug as string;

  const { project, members, isLoading } = useProject(projectSlug);
  const { user } = useCurrentUser();
  const permissions = usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  const removeMember = useMutation(api.projectMembers.removeMember);
  const changeRole = useMutation(api.projectMembers.changeRole);

  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const handleRemoveMember = useCallback(
    async (memberId: string) => {
      try {
        await removeMember({
          memberId: memberId as Id<"projectMembers">,
        });
        toast.success("Member removed");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to remove member";
        toast.error("Remove failed", { description: message });
      }
    },
    [removeMember]
  );

  const handleChangeRole = useCallback(
    async (memberId: string, role: MemberRole) => {
      if (role === "owner") return; // Owner role is not assignable via changeRole
      try {
        await changeRole({
          memberId: memberId as Id<"projectMembers">,
          role,
        });
        toast.success(`Role changed to ${role}`);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to change role";
        toast.error("Role change failed", { description: message });
      }
    },
    [changeRole]
  );

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  // Project not found
  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <h1 className="text-lg font-semibold text-foreground">
          Project not found
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The project you are looking for does not exist.
        </p>
      </div>
    );
  }

  // No permission
  if (!permissions.isOwner) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-destructive/10">
          <HugeiconsIcon
            icon={Alert02Icon}
            strokeWidth={1.5}
            className="size-6 text-destructive"
          />
        </div>
        <h1 className="text-lg font-semibold text-foreground">
          Access Denied
        </h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          You don&apos;t have permission to manage members. Only the project
          owner can access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back link */}
      <Link
        href={`/${projectSlug}/settings`}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <HugeiconsIcon
          icon={ArrowLeft01Icon}
          strokeWidth={2}
          className="size-3.5"
        />
        Back to Settings
      </Link>

      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={UserGroupIcon}
              strokeWidth={2}
              className="size-5 text-muted-foreground"
            />
            <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage who has access to{" "}
            <span className="font-medium text-foreground">{project.name}</span>{" "}
            and their roles.
          </p>
        </div>

        <Button onClick={() => setInviteDialogOpen(true)}>
          <HugeiconsIcon
            icon={UserAdd01Icon}
            strokeWidth={2}
            className="size-4"
          />
          Invite Member
        </Button>
      </div>

      <MemberList
        members={members ?? []}
        currentUserId={user?.id}
        isOwner={permissions.isOwner}
        onRemove={handleRemoveMember}
        onChangeRole={handleChangeRole}
      />

      <InviteDialog
        projectId={project._id}
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
      />
    </div>
  );
}
