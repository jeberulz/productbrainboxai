"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Share01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarStack } from "@/components/shared/avatar-stack";
import { InviteDialog } from "@/components/collaboration/invite-dialog";
import { useProject } from "@/hooks/use-project";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";

interface ProjectActionsProps {
  projectSlug: string;
}

export function ProjectActions({ projectSlug }: ProjectActionsProps) {
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const { project, members, isLoading } = useProject(projectSlug);
  const { user } = useCurrentUser();
  const permissions = usePermissions({
    project,
    members,
    currentUserId: user?.id,
  });

  // Filter accepted members for avatar display
  const acceptedMembers = members?.filter(m => m.status === "accepted") ?? [];

  // Map to AvatarStack format
  const avatarUsers = acceptedMembers.map(m => ({
    name: m.name,
    imageUrl: m.avatarUrl,
  }));

  // Show loading skeleton while data loads
  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center">
          <Skeleton className="size-6 rounded-full" />
          <Skeleton className="size-6 rounded-full -ml-2" />
          <Skeleton className="size-6 rounded-full -ml-2" />
        </div>
      </div>
    );
  }

  // Don't render if project not found
  if (!project) {
    return null;
  }

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Member Avatars */}
        {avatarUsers.length > 0 && (
          <AvatarStack users={avatarUsers} max={3} size="sm" />
        )}

        {/* Share Button (owner-only) */}
        {permissions.isOwner && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setInviteDialogOpen(true)}
              >
                <HugeiconsIcon
                  icon={Share01Icon}
                  strokeWidth={2}
                  className="size-4"
                />
                <span className="sr-only">Share project</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Share project</TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Invite Dialog */}
      <InviteDialog
        projectId={project._id}
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
      />
    </>
  );
}
