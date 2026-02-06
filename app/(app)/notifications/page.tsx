"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { NotificationItem } from "@/components/notifications/notification-item";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Notification03Icon } from "@hugeicons/core-free-icons";
import type { Notification } from "@/lib/types";

export default function NotificationsPage() {
  const { user, isLoading: userLoading } = useCurrentUser();

  const notifications = useQuery(
    api.notifications.getByUser,
    user?.id ? {} : "skip"
  ) as Notification[] | undefined;

  const unreadCount = useQuery(
    api.notifications.getUnreadCount,
    user?.id ? {} : "skip"
  ) as number | undefined;

  const markAllAsRead = useMutation(api.notifications.markAllAsRead);

  const isLoading = userLoading || notifications === undefined;

  async function handleMarkAllAsRead() {
    if (!user?.id) return;
    try {
      await markAllAsRead({});
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  }

  if (isLoading) {
    return <PageSkeleton />;
  }

  const hasUnread = (unreadCount ?? 0) > 0;
  const totalCount = notifications?.length ?? 0;

  return (
    <div className="-m-6 flex h-[calc(100vh-(--spacing(14)))] flex-col">
      {/* Page header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Notifications
          </h1>
          {totalCount > 0 && (
            <Badge variant="secondary" className="tabular-nums">
              {totalCount}
            </Badge>
          )}
        </div>
        {hasUnread && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllAsRead}
          >
            Mark all as read
          </Button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {totalCount === 0 ? (
          <EmptyState
            icon={Notification03Icon}
            title="No notifications yet"
            description="When someone mentions you, comments on your tasks, or invites you to a project, notifications will appear here."
          />
        ) : (
          <div className="flex flex-col">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
