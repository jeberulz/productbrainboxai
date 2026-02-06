"use client";

import { cn } from "@/lib/utils";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";

type AvatarSize = "sm" | "md" | "lg";

interface UserAvatarProps {
  name?: string;
  imageUrl?: string;
  size?: AvatarSize;
  className?: string;
}

const sizeMap: Record<AvatarSize, "sm" | "default" | "lg"> = {
  sm: "sm",
  md: "default",
  lg: "lg",
};

const fallbackColors = [
  "bg-red-500/15 text-red-600 dark:text-red-400",
  "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  "bg-pink-500/15 text-pink-600 dark:text-pink-400",
  "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
  "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
];

function getInitials(name?: string): string {
  if (!name) return "?";
  const words = name.trim().split(/\s+/);
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

function getColorFromName(name?: string): string {
  if (!name) return fallbackColors[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % fallbackColors.length;
  return fallbackColors[index];
}

export function UserAvatar({
  name,
  imageUrl,
  size = "md",
  className,
}: UserAvatarProps) {
  const initials = getInitials(name);
  const colorClass = getColorFromName(name);

  return (
    <Avatar size={sizeMap[size]} className={cn(className)}>
      {imageUrl && (
        <AvatarImage src={imageUrl} alt={name ?? "User avatar"} />
      )}
      <AvatarFallback className={cn("font-medium", colorClass)}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

export type { UserAvatarProps, AvatarSize };
