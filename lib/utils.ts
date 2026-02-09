import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")     // fenced code blocks
    .replace(/#{1,6}\s+/g, "")          // headers
    .replace(/\*\*(.+?)\*\*/g, "$1")    // bold **
    .replace(/__(.+?)__/g, "$1")         // bold __
    .replace(/\*(.+?)\*/g, "$1")        // italic *
    .replace(/_(.+?)_/g, "$1")          // italic _
    .replace(/~~(.+?)~~/g, "$1")        // strikethrough
    .replace(/`(.+?)`/g, "$1")          // inline code
    .replace(/!\[.*?\]\(.+?\)/g, "")    // images
    .replace(/\[(.+?)\]\(.+?\)/g, "$1") // links
    .replace(/^[-*+]\s+/gm, "")         // unordered list items
    .replace(/^\d+\.\s+/gm, "")         // ordered list items
    .replace(/^>\s+/gm, "")             // blockquotes
    .replace(/\n{3,}/g, "\n\n")         // excess newlines
    .trim();
}
