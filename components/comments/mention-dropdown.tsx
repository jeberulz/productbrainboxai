"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { ProjectMember } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MentionDropdownProps {
  /** All accepted members in the project. */
  members: ProjectMember[];
  /** The current search query (text after the "@" character). */
  query: string;
  /** Absolute position for the dropdown relative to the textarea wrapper. */
  position: { top: number; left: number };
  /** Called when a member is selected (click or Enter). */
  onSelect: (member: ProjectMember) => void;
  /** Called when the dropdown should close (Escape or outside click). */
  onClose: () => void;
}

const MAX_RESULTS = 5;

export function MentionDropdown({
  members,
  query,
  position,
  onSelect,
  onClose,
}: MentionDropdownProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Filter members by name or email, case-insensitive
  const filtered = members
    .filter((m) => {
      if (m.status !== "accepted") return false;
      const q = query.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
      );
    })
    .slice(0, MAX_RESULTS);

  // Reset active index when the query or results change
  // Using flushSync to ensure synchronous state update before render
  useEffect(() => {
    // This is intentional - we want to reset the active index when query changes
    // to ensure the first result is always highlighted when user types
    if (activeIndex !== 0) {
      setActiveIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Keep active item scrolled into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.children[activeIndex] as HTMLElement | undefined;
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // Keyboard handler — attached to the document so it captures
  // arrow keys even when the textarea has focus.
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filtered.length);
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
        return;
      }

      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        const member = filtered[activeIndex];
        if (member) {
          onSelect(member);
        }
      }
    },
    [filtered, activeIndex, onClose, onSelect]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [handleKeyDown]);

  // Close if clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  if (filtered.length === 0) {
    return (
      <div
        className="absolute z-50 w-64 rounded-md border border-border bg-popover p-2 text-xs text-muted-foreground shadow-md"
        style={{ top: position.top, left: position.left }}
      >
        No members found
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className="absolute z-50 w-64 overflow-hidden rounded-md border border-border bg-popover shadow-md"
      style={{ top: position.top, left: position.left }}
    >
      {filtered.map((member, index) => (
        <button
          key={member._id}
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors",
            index === activeIndex
              ? "bg-accent text-accent-foreground"
              : "text-foreground hover:bg-accent/50"
          )}
          onMouseEnter={() => setActiveIndex(index)}
          onMouseDown={(e) => {
            // Prevent the textarea from losing focus
            e.preventDefault();
          }}
          onClick={() => onSelect(member)}
        >
          <UserAvatar
            name={member.name}
            imageUrl={member.avatarUrl}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{member.name}</div>
            <div className="truncate text-muted-foreground">
              {member.email}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
