"use client";

import { useMemo } from "react";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { EmptyState } from "@/components/shared/empty-state";
import { MemberRow } from "@/components/collaboration/member-row";
import type { MemberRole, ProjectMember } from "@/lib/types";

interface MemberListProps {
  members: ProjectMember[];
  currentUserId?: string;
  isOwner: boolean;
  onRemove: (memberId: string) => void;
  onChangeRole: (memberId: string, role: MemberRole) => void;
}

export function MemberList({
  members,
  currentUserId,
  isOwner,
  onRemove,
  onChangeRole,
}: MemberListProps) {
  const { owners, accepted, pending } = useMemo(() => {
    const owners: ProjectMember[] = [];
    const accepted: ProjectMember[] = [];
    const pending: ProjectMember[] = [];

    for (const member of members) {
      if (member.role === "owner") {
        owners.push(member);
      } else if (member.status === "accepted") {
        accepted.push(member);
      } else if (member.status === "pending") {
        pending.push(member);
      }
    }

    return { owners, accepted, pending };
  }, [members]);

  const hasNonOwnerMembers = accepted.length > 0 || pending.length > 0;

  if (members.length === 0) {
    return (
      <EmptyState
        icon={UserGroupIcon}
        title="No members yet"
        description="Invite team members to collaborate on this project."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Owners */}
      {owners.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Owner
          </h3>
          <div className="space-y-2">
            {owners.map((member) => (
              <MemberRow
                key={member._id}
                member={member}
                isCurrentUser={member.userId === currentUserId}
                isOwner={isOwner}
                onRemove={() => onRemove(member._id)}
                onChangeRole={(role) => onChangeRole(member._id, role)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Accepted Members */}
      {accepted.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Members
          </h3>
          <div className="space-y-2">
            {accepted.map((member) => (
              <MemberRow
                key={member._id}
                member={member}
                isCurrentUser={member.userId === currentUserId}
                isOwner={isOwner}
                onRemove={() => onRemove(member._id)}
                onChangeRole={(role) => onChangeRole(member._id, role)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Pending Invites */}
      {pending.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Pending Invites
          </h3>
          <div className="space-y-2">
            {pending.map((member) => (
              <MemberRow
                key={member._id}
                member={member}
                isCurrentUser={false}
                isOwner={isOwner}
                onRemove={() => onRemove(member._id)}
                onChangeRole={(role) => onChangeRole(member._id, role)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty state for non-owner members only */}
      {!hasNonOwnerMembers && owners.length > 0 && (
        <div className="py-6 text-center">
          <p className="text-xs text-muted-foreground">
            No other members yet. Use the invite button above to add collaborators.
          </p>
        </div>
      )}
    </div>
  );
}

export type { MemberListProps };
