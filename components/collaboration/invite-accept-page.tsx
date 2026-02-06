"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserAdd01Icon,
  Tick02Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "@/components/shared/role-badge";
import { Separator } from "@/components/ui/separator";
import type { MemberRole } from "@/lib/types";

interface InviteData {
  projectName: string;
  inviterName: string;
  role: MemberRole;
  email: string;
}

interface InviteAcceptPageProps {
  invite: InviteData;
  onAccept: () => void;
  onDecline: () => void;
  isLoading: boolean;
}

const roleDescriptions: Record<MemberRole, string> = {
  owner: "As an owner, you will have full control over the project including managing members and settings.",
  collaborator:
    "As a collaborator, you can edit tasks, update deliverables, post comments, and contribute to research.",
  viewer:
    "As a viewer, you can browse tasks, deliverables, and project progress, but you cannot make edits.",
};

export function InviteAcceptPage({
  invite,
  onAccept,
  onDecline,
  isLoading,
}: InviteAcceptPageProps) {
  return (
    <Card className="w-full border border-border">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10">
          <HugeiconsIcon
            icon={UserAdd01Icon}
            strokeWidth={1.5}
            className="size-6 text-primary"
          />
        </div>
        <CardTitle className="text-xl font-semibold tracking-tight">
          You have been invited
        </CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground">
            {invite.inviterName}
          </span>{" "}
          invited you to join a project
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Project</span>
            <span className="text-sm font-medium text-foreground">
              {invite.projectName}
            </span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Your role</span>
            <RoleBadge role={invite.role} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Invited as</span>
            <span className="text-sm text-foreground">{invite.email}</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {roleDescriptions[invite.role]}
        </p>
      </CardContent>

      <CardFooter className="flex gap-2 justify-end">
        <Button
          variant="outline"
          onClick={onDecline}
          disabled={isLoading}
        >
          <HugeiconsIcon
            icon={Cancel01Icon}
            strokeWidth={2}
            className="size-4"
          />
          Decline
        </Button>
        <Button onClick={onAccept} disabled={isLoading}>
          <HugeiconsIcon
            icon={Tick02Icon}
            strokeWidth={2}
            className="size-4"
          />
          {isLoading ? "Accepting..." : "Accept Invite"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export type { InviteAcceptPageProps, InviteData };
