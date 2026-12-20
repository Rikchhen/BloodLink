"use client";

import { useCallback, useEffect, useState } from "react";

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

/**
 * Loads data in an effect without the two problems the hand-rolled version had:
 *
 * 1. No synchronous setState in the effect body — the first state write happens
 *    after the await, so there is no cascading render on mount.
 * 2. Results from a superseded or unmounted fetch are discarded, so a slow
 *    response can never overwrite a newer one.
 *
 * `fetcher` must be stable — wrap it in useCallback with its real dependencies.
 */
export function useAsyncData<T>(fetcher: () => Promise<T>, errorMessage: string) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await fetcher();
        if (!cancelled) setState({ data, loading: false, error: null });
      } catch {
        if (!cancelled) setState({ data: null, loading: false, error: errorMessage });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetcher, errorMessage, version]);

  /** Refetch. Safe to call from event handlers. */
  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    setVersion((v) => v + 1);
  }, []);

  return { data: state.data, loading: state.loading, error: state.error, reload };
}
