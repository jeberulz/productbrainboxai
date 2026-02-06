"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { User } from "@/lib/types";

interface UseCurrentUserReturn {
  /** The authenticated user. `undefined` while loading, `null` if not signed in. */
  user: User | null | undefined;
  /** True while the user query is still in flight. */
  isLoading: boolean;
}

/**
 * Fetches the currently authenticated user from Convex via the
 * `users.getCurrentUser` query.
 *
 * Returns `null` when the user is not authenticated, and `undefined` while
 * the initial query is still loading.
 */
export function useCurrentUser(): UseCurrentUserReturn {
  const user = useQuery(api.users.getCurrentUser) as User | null | undefined;

  return {
    user,
    isLoading: user === undefined,
  };
}
