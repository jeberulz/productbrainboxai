/**
 * Utility functions for the comments system.
 *
 * - parseMentions: splits a comment body into text and mention segments
 * - extractMentionIds: pulls user IDs out of @[Name](userId) patterns
 * - formatRelativeTime: human-friendly relative timestamps
 */

// ---------------------------------------------------------------------------
// Mention parsing
// ---------------------------------------------------------------------------

/** A segment of comment body text — either plain text or an @mention. */
export interface MentionSegment {
  type: "text" | "mention";
  content: string;
  userId?: string;
  parentType?: "task" | "deliverable";
}

/**
 * Regex for the mention format `@[Display Name](userId)`.
 *
 * Capture groups:
 *  1 — Display Name
 *  2 — userId
 */
const MENTION_REGEX = /@\[([^\]]+)\]\(([^)]+)\)/g;

/**
 * Splits a comment body into an array of text and mention segments.
 *
 * Example input:  "Hey @[Alice](user_123), take a look"
 * Example output: [
 *   { type: "text", content: "Hey " },
 *   { type: "mention", content: "Alice", userId: "user_123" },
 *   { type: "text", content: ", take a look" },
 * ]
 */
export function parseMentions(body: string): MentionSegment[] {
  const segments: MentionSegment[] = [];
  let lastIndex = 0;

  const regex = new RegExp(MENTION_REGEX.source, "g");
  let match: RegExpExecArray | null;

  while ((match = regex.exec(body)) !== null) {
    // Plain text before this mention
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        content: body.slice(lastIndex, match.index),
      });
    }

    segments.push({
      type: "mention",
      content: match[1],
      userId: match[2],
    });

    lastIndex = match.index + match[0].length;
  }

  // Remaining plain text after the last mention
  if (lastIndex < body.length) {
    segments.push({
      type: "text",
      content: body.slice(lastIndex),
    });
  }

  // If there were no mentions at all, return a single text segment
  if (segments.length === 0) {
    segments.push({ type: "text", content: body });
  }

  return segments;
}

/**
 * Extracts all unique user IDs from `@[Name](userId)` patterns in the body.
 */
export function extractMentionIds(body: string): string[] {
  const ids = new Set<string>();
  const regex = new RegExp(MENTION_REGEX.source, "g");
  let match: RegExpExecArray | null;

  while ((match = regex.exec(body)) !== null) {
    ids.add(match[2]);
  }

  return Array.from(ids);
}

// ---------------------------------------------------------------------------
// Relative time formatting
// ---------------------------------------------------------------------------

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

/**
 * Formats a Unix-ms timestamp as a human-friendly relative string.
 *
 * - "just now"         (< 1 min)
 * - "2m ago"           (< 1 hour)
 * - "3h ago"           (< 24 hours)
 * - "yesterday"        (24–48 hours)
 * - "3d ago"           (2–7 days)
 * - "Jan 15"           (> 7 days, same year)
 * - "Jan 15, 2024"     (> 7 days, different year)
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  if (diff < MINUTE) {
    return "just now";
  }

  if (diff < HOUR) {
    const mins = Math.floor(diff / MINUTE);
    return `${mins}m ago`;
  }

  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR);
    return `${hours}h ago`;
  }

  if (diff < 2 * DAY) {
    return "yesterday";
  }

  if (diff < WEEK) {
    const days = Math.floor(diff / DAY);
    return `${days}d ago`;
  }

  const date = new Date(timestamp);
  const currentYear = new Date().getFullYear();
  const month = date.toLocaleString("en-US", { month: "short" });
  const day = date.getDate();

  if (date.getFullYear() === currentYear) {
    return `${month} ${day}`;
  }

  return `${month} ${day}, ${date.getFullYear()}`;
}
