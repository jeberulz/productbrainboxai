"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Tick02Icon,
  Cancel01Icon,
  Alert02Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import {
  InviteAcceptPage,
} from "@/components/collaboration/invite-accept-page";
import type { InviteData } from "@/components/collaboration/invite-accept-page";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function InviteTokenPage() {
  const params = useParams();
  const router = useRouter();
  const inviteToken = params.inviteToken as string;

  const { isAuthenticated } = useConvexAuth();
  const { user } = useCurrentUser();

  const invite = useQuery(
    api.projectMembers.getByInviteToken,
    inviteToken ? { inviteToken } : "skip"
  );

  const acceptInvite = useMutation(api.projectMembers.acceptInvite);
  const declineInvite = useMutation(api.projectMembers.declineInvite);

  const [isProcessing, setIsProcessing] = useState(false);

  // Loading state
  if (invite === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-md px-4">
          <Card className="w-full border border-border">
            <CardHeader className="text-center">
              <Skeleton className="mx-auto mb-2 h-12 w-12 rounded-xl" />
              <Skeleton className="mx-auto h-6 w-48" />
              <Skeleton className="mx-auto h-4 w-64 mt-2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Invalid token
  if (invite === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-md px-4">
          <Card className="w-full border border-border">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-destructive/10">
                <HugeiconsIcon
                  icon={Alert02Icon}
                  strokeWidth={1.5}
                  className="size-6 text-destructive"
                />
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight">
                Invalid Invite
              </CardTitle>
              <CardDescription>
                This invite link is invalid or has expired. Please ask the
                project owner for a new invite.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button variant="outline" onClick={() => router.push("/")}>
                Go Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Already accepted
  if (invite.status === "accepted") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-md px-4">
          <Card className="w-full border border-border">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-emerald-500/10">
                <HugeiconsIcon
                  icon={Tick02Icon}
                  strokeWidth={1.5}
                  className="size-6 text-emerald-500"
                />
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight">
                Invite Already Accepted
              </CardTitle>
              <CardDescription>
                This invite has already been accepted. You can access the project
                from your dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button onClick={() => router.push(`/${invite.projectSlug}`)}>
                Go to Project
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Already declined
  if (invite.status === "declined") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-md px-4">
          <Card className="w-full border border-border">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-muted">
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  strokeWidth={1.5}
                  className="size-6 text-muted-foreground"
                />
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight">
                Invite Declined
              </CardTitle>
              <CardDescription>
                This invite has been declined. If you changed your mind, ask the
                project owner for a new invite.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button variant="outline" onClick={() => router.push("/")}>
                Go Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Expired invite — computed client-side from expiresAt to keep the query deterministic
  const isExpired =
    invite.status === "pending" &&
    invite.expiresAt != null &&
    Date.now() > invite.expiresAt;

  if (isExpired) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-md px-4">
          <Card className="w-full border border-border">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-muted">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  strokeWidth={1.5}
                  className="size-6 text-muted-foreground"
                />
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight">
                Invite Expired
              </CardTitle>
              <CardDescription>
                This invite link has expired. Please ask the project owner to
                send you a new invitation.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button variant="outline" onClick={() => router.push("/")}>
                Go Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Pending invite — show accept/decline UI
  const inviteData: InviteData = {
    projectName: invite.projectName,
    inviterName: invite.inviterName ?? "Someone",
    role: invite.role,
    email: invite.email,
  };

  async function handleAccept() {
    // If user is not logged in, redirect to login with return URL
    if (!isAuthenticated || !user) {
      const returnUrl = `/invite/${inviteToken}`;
      router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }

    setIsProcessing(true);
    try {
      await acceptInvite({
        inviteToken,
      });
      toast.success("Invite accepted! Redirecting to project...");
      router.push(`/${invite?.projectSlug}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to accept invite";
      toast.error("Failed to accept invite", { description: message });
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleDecline() {
    setIsProcessing(true);
    try {
      await declineInvite({ inviteToken });
      toast.success("Invite declined");
      router.push("/");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to decline invite";
      toast.error("Failed to decline invite", { description: message });
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md px-4">
        <InviteAcceptPage
          invite={inviteData}
          onAccept={handleAccept}
          onDecline={handleDecline}
          isLoading={isProcessing}
        />
      </div>
    </div>
  );
}
