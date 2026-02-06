"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ViewMode } from "@/lib/types";

const VALID_VIEW_MODES: ViewMode[] = ["list", "board", "timeline"];
const DEFAULT_VIEW_MODE: ViewMode = "list";

interface UseViewModeReturn {
  /** Current view mode derived from the URL search param `?view=`. */
  viewMode: ViewMode;
  /** Update the view mode by replacing the `?view=` search param. */
  setViewMode: (mode: ViewMode) => void;
}

/**
 * Syncs the current view mode with the URL search params.
 *
 * The view mode is stored as `?view=list|board|timeline`. When the param is
 * missing or invalid the hook defaults to "list".
 */
export function useViewMode(): UseViewModeReturn {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawView = searchParams.get("view");
  const viewMode: ViewMode =
    rawView && VALID_VIEW_MODES.includes(rawView as ViewMode)
      ? (rawView as ViewMode)
      : DEFAULT_VIEW_MODE;

  const setViewMode = useCallback(
    (mode: ViewMode) => {
      const params = new URLSearchParams(searchParams.toString());
      if (mode === DEFAULT_VIEW_MODE) {
        params.delete("view");
      } else {
        params.set("view", mode);
      }
      const query = params.toString();
      const path = query ? `?${query}` : window.location.pathname;
      router.replace(path, { scroll: false });
    },
    [router, searchParams]
  );

  return {
    viewMode,
    setViewMode,
  };
}
