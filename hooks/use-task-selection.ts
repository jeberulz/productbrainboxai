"use client";

import { useCallback, useState } from "react";

interface UseTaskSelectionReturn {
  /** Index of the currently focused task in the visible list. */
  selectedIndex: number;
  /** Set of task IDs that are currently multi-selected. */
  selectedIds: Set<string>;
  /** Directly set the focused index. */
  setSelectedIndex: (index: number) => void;
  /** Toggle an individual task's selection state. */
  toggleSelection: (taskId: string) => void;
  /** Select all tasks by their IDs. */
  selectAll: (taskIds: string[]) => void;
  /** Clear the entire selection. */
  clearSelection: () => void;
  /** Check if a specific task is selected. */
  isSelected: (taskId: string) => boolean;
  /** Move the focused index up by one (clamped to 0). */
  moveUp: () => void;
  /** Move the focused index down by one (clamped to maxIndex). */
  moveDown: (maxIndex: number) => void;
}

/**
 * Manages focused task index and multi-select state for the task list.
 *
 * `selectedIndex` tracks which row is "focused" for keyboard navigation.
 * `selectedIds` tracks which tasks are actively selected (e.g. for batch
 * operations or visual highlighting).
 */
export function useTaskSelection(): UseTaskSelectionReturn {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelection = useCallback((taskId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback((taskIds: string[]) => {
    setSelectedIds(new Set(taskIds));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isSelected = useCallback(
    (taskId: string) => selectedIds.has(taskId),
    [selectedIds]
  );

  const moveUp = useCallback(() => {
    setSelectedIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const moveDown = useCallback((maxIndex: number) => {
    setSelectedIndex((prev) => Math.min(maxIndex, prev + 1));
  }, []);

  return {
    selectedIndex,
    selectedIds,
    setSelectedIndex,
    toggleSelection,
    selectAll,
    clearSelection,
    isSelected,
    moveUp,
    moveDown,
  };
}
