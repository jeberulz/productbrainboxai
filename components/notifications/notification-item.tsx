"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  AtIcon,
  Comment01Icon,
  Tick01Icon,
  CheckmarkCircle01Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import type { Notification, NotificationType } from "@/lib/types";
import { cn } from "@/lib/utils";

function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

const typeIcons: Record<NotificationType, IconSvgElement> = {
  mention: AtIcon,
  comment: Comment01Icon,
  status_change: Tick01Icon,
  deliverable_complete: CheckmarkCircle01Icon,
  invite: Mail01Icon,
};

interface NotificationItemProps {
  notification: Notification;
  onNavigate?: () => void;
}

export function NotificationItem({ notification, onNavigate }: NotificationItemProps) {
  const router = useRouter();
  const markAsRead = useMutation(api.notifications.markAsRead);

  const icon = typeIcons[notification.type];

  async function handleClick() {
    try {
      if (!notification.isRead) {
        await markAsRead({ id: notification._id });
      }
    } catch {
      toast.error("Failed to mark notification as read");
    }

    onNavigate?.();

    // Deep-link based on notification type
    const slug = notification.projectSlug;
    if (!slug) {
      router.push("/notifications");
      return;
    }

    switch (notification.linkType) {
      case "task":
        router.push(`/${slug}/tasks?task=${notification.linkId}`);
        break;
      case "deliverable":
        router.push(`/${slug}/deliverables`);
        break;
      case "project":
      case "invite":
        router.push(`/${slug}`);
        break;
      default:
        router.push("/notifications");
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/50",
        !notification.isRead && "border-l-2 border-l-primary bg-primary/5",
        notification.isRead && "border-l-2 border-l-transparent opacity-70"
      )}
    >
      <div
        className={cn(
          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md",
          !notification.isRead ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
        )}
      >
        <HugeiconsIcon icon={icon} strokeWidth={2} className="size-3.5" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "text-xs leading-tight",
            !notification.isRead ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {notification.title}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {notification.body}
        </span>
      </div>

      <span className="shrink-0 text-[10px] text-muted-foreground">
        {formatTimeAgo(notification.createdAt)}
      </span>
    </button>
  );
}

export type { NotificationItemProps };
