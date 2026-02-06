"use client";

import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/components/notifications/notification-item";
import type { Notification } from "@/lib/types";

interface NotificationDropdownProps {
  onClose: () => void;
}

export function NotificationDropdown({ onClose }: NotificationDropdownProps) {
  const { user } = useCurrentUser();

  const notifications = useQuery(
    api.notifications.getByUser,
    user?.id ? {} : "skip"
  ) as Notification[] | undefined;

  const unreadCount = useQuery(
    api.notifications.getUnreadCount,
    user?.id ? {} : "skip"
  ) as number | undefined;

  const markAllAsRead = useMutation(api.notifications.markAllAsRead);

  async function handleMarkAllAsRead() {
    if (!user?.id) return;
    try {
      await markAllAsRead({});
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  }

  const hasUnread = (unreadCount ?? 0) > 0;
  const hasNotifications = notifications && notifications.length > 0;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-3 pb-2">
        <h3 className="text-sm font-medium text-foreground">Notifications</h3>
        {hasUnread && (
          <Button
            variant="ghost"
            size="xs"
            onClick={handleMarkAllAsRead}
            className="text-muted-foreground"
          >
            Mark all as read
          </Button>
        )}
      </div>

      <ScrollArea className="max-h-[400px]">
        {hasNotifications ? (
          <div className="flex flex-col">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                onNavigate={onClose}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <p className="text-xs text-muted-foreground">No notifications yet</p>
          </div>
        )}
      </ScrollArea>

      {hasNotifications && (
        <div className="border-t border-border px-3 pt-2">
          <Button
            variant="ghost"
            size="xs"
            asChild
            className="w-full text-muted-foreground"
            onClick={onClose}
          >
            <Link href="/notifications">View all</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

export type { NotificationDropdownProps };
