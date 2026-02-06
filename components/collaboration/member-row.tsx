"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  MoreHorizontalIcon,
  UserRemove01Icon,
  Exchange01Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { RoleBadge } from "@/components/shared/role-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { MemberRole, ProjectMember } from "@/lib/types";

interface MemberRowProps {
  member: ProjectMember;
  isCurrentUser: boolean;
  isOwner: boolean;
  onRemove: () => void;
  onChangeRole: (role: MemberRole) => void;
}

export function MemberRow({
  member,
  isCurrentUser,
  isOwner,
  onRemove,
  onChangeRole,
}: MemberRowProps) {
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);

  const isPending = member.status === "pending";
  const isDeclined = member.status === "declined";
  const isMemberOwner = member.role === "owner";
  const canShowActions = isOwner && !isCurrentUser && !isMemberOwner;

  const displayName = isPending ? member.email : member.name;
  const alternateRole: MemberRole =
    member.role === "collaborator" ? "viewer" : "collaborator";

  return (
    <>
      <div className="flex items-center justify-between gap-4 rounded-lg border border-border/50 bg-card/50 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <UserAvatar
            name={member.name}
            imageUrl={member.avatarUrl}
            size="sm"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground truncate">
                {displayName}
              </span>
              {isCurrentUser && (
                <Badge
                  variant="outline"
                  className="text-[10px] text-muted-foreground"
                >
                  You
                </Badge>
              )}
            </div>
            {!isPending && member.email && (
              <p className="text-xs text-muted-foreground truncate">
                {member.email}
              </p>
            )}
            {isPending && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  strokeWidth={2}
                  className="size-3"
                />
                <span>Invite pending</span>
              </div>
            )}
            {isDeclined && (
              <p className="text-xs text-destructive">Invite declined</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPending ? (
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-yellow-500/10 text-yellow-600 border-yellow-500/20 dark:bg-yellow-400/15 dark:text-yellow-400"
            >
              Pending
            </Badge>
          ) : (
            <RoleBadge role={member.role} />
          )}

          {canShowActions && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm">
                  <HugeiconsIcon
                    icon={MoreHorizontalIcon}
                    strokeWidth={2}
                    className="size-4"
                  />
                  <span className="sr-only">Member actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isPending && (
                  <DropdownMenuItem onClick={() => onChangeRole(alternateRole)}>
                    <HugeiconsIcon
                      icon={Exchange01Icon}
                      strokeWidth={2}
                      className="size-4"
                    />
                    Change to{" "}
                    {alternateRole === "collaborator"
                      ? "Collaborator"
                      : "Viewer"}
                  </DropdownMenuItem>
                )}
                {!isPending && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setShowRemoveDialog(true)}
                >
                  <HugeiconsIcon
                    icon={UserRemove01Icon}
                    strokeWidth={2}
                    className="size-4"
                  />
                  {isPending ? "Revoke invite" : "Remove member"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isPending ? "Revoke Invite" : "Remove Member"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isPending
                ? `Are you sure you want to revoke the invite for ${member.email}? They will no longer be able to join this project.`
                : `Are you sure you want to remove ${member.name} from this project? They will lose access immediately.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                onRemove();
                setShowRemoveDialog(false);
              }}
            >
              {isPending ? "Revoke" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export type { MemberRowProps };
