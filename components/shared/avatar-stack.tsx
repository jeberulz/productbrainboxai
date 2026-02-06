"use client";

import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { AvatarSize } from "@/components/shared/user-avatar";

interface AvatarStackUser {
  name?: string;
  imageUrl?: string;
}

interface AvatarStackProps {
  users: AvatarStackUser[];
  max?: number;
  size?: "sm" | "md";
}

const overflowSizeClasses: Record<"sm" | "md", string> = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
};

export function AvatarStack({
  users,
  max = 3,
  size = "md",
}: AvatarStackProps) {
  const visibleUsers = users.slice(0, max);
  const overflowCount = users.length - max;

  const avatarSize: AvatarSize = size;

  return (
    <div className="flex items-center">
      {visibleUsers.map((user, index) => (
        <div
          key={index}
          className={cn("relative ring-2 ring-background rounded-full", {
            "-ml-2": index > 0,
          })}
          style={{ zIndex: visibleUsers.length - index }}
        >
          <UserAvatar
            name={user.name}
            imageUrl={user.imageUrl}
            size={avatarSize}
          />
        </div>
      ))}
      {overflowCount > 0 && (
        <div
          className={cn(
            "relative -ml-2 flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background",
            overflowSizeClasses[size]
          )}
          style={{ zIndex: 0 }}
        >
          +{overflowCount}
        </div>
      )}
    </div>
  );
}

export type { AvatarStackProps, AvatarStackUser };
