"use client";

import { useEffect } from "react";
import type { TaskPriority, ViewMode } from "@/lib/types";

interface KeyboardShortcutHandlers {
  onCommandPalette?: () => void;
  onNavigateDown?: () => void;
  onNavigateUp?: () => void;
  onOpen?: () => void;
  onClose?: () => void;
  onToggleSelect?: () => void;
  onSetPriority?: (priority: TaskPriority) => void;
  onCycleStatus?: () => void;
  onCreateTask?: () => void;
  onSwitchView?: (view: ViewMode) => void;
}

/**
 * Returns true when the keyboard event originates from an element where the
 * user is actively typing (input, textarea, contenteditable, or select).
 * In those cases we do NOT want to intercept single-key shortcuts.
 */
function isTypingInInput(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;

  const tagName = target.tagName.toLowerCase();
  if (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select"
  ) {
    return true;
  }

  if (target.isContentEditable) {
    return true;
  }

  return false;
}

/**
 * Global keyboard shortcut hook. Registers a single `keydown` listener on
 * `document` and dispatches to the provided handler callbacks.
 *
 * Single-key shortcuts (j, k, s, etc.) are suppressed while the user is
 * focused on an input, textarea, or contenteditable element. Modifier
 * shortcuts (Cmd+K) are always active.
 */
export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const metaOrCtrl = event.metaKey || event.ctrlKey;

      // ---------------------------------------------------------------
      // Modifier shortcuts — always active regardless of focus
      // ---------------------------------------------------------------

      if (metaOrCtrl && event.key === "k") {
        event.preventDefault();
        handlers.onCommandPalette?.();
        return;
      }

      // ---------------------------------------------------------------
      // Single-key shortcuts — skip when the user is typing
      // ---------------------------------------------------------------

      if (isTypingInInput(event)) return;

      switch (event.key) {
        case "j": {
          event.preventDefault();
          handlers.onNavigateDown?.();
          break;
        }
        case "k": {
          event.preventDefault();
          handlers.onNavigateUp?.();
          break;
        }
        case "Enter": {
          event.preventDefault();
          handlers.onOpen?.();
          break;
        }
        case "Escape": {
          event.preventDefault();
          handlers.onClose?.();
          break;
        }
        case "x": {
          event.preventDefault();
          handlers.onToggleSelect?.();
          break;
        }
        case "1": {
          event.preventDefault();
          handlers.onSetPriority?.("urgent");
          break;
        }
        case "2": {
          event.preventDefault();
          handlers.onSetPriority?.("high");
          break;
        }
        case "3": {
          event.preventDefault();
          handlers.onSetPriority?.("medium");
          break;
        }
        case "4": {
          event.preventDefault();
          handlers.onSetPriority?.("low");
          break;
        }
        case "s": {
          event.preventDefault();
          handlers.onCycleStatus?.();
          break;
        }
        case "c": {
          event.preventDefault();
          handlers.onCreateTask?.();
          break;
        }
        case "b": {
          event.preventDefault();
          handlers.onSwitchView?.("board");
          break;
        }
        case "l": {
          event.preventDefault();
          handlers.onSwitchView?.("list");
          break;
        }
        case "t": {
          event.preventDefault();
          handlers.onSwitchView?.("timeline");
          break;
        }
        default:
          break;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handlers]);
}
