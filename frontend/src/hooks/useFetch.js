import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client';

/**
 * GET `url` with `params`; refetches when either changes.
 * Keeps the previous data while reloading so tables don't flicker during pagination.
 * Pass url = null to skip fetching.
 */
export function useFetch(url, params) {
  const [state, setState] = useState({ data: null, loading: Boolean(url), error: null });
  const [tick, setTick] = useState(0);
  const key = url ? `${url}?${JSON.stringify(params ?? {})}` : null;

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(url, { params, signal: controller.signal })
      .then((res) => setState({ data: res.data, loading: false, error: null }))
      .catch((err) => {
        if (err.name === 'CanceledError') return;
        setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback(
    (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    [],
  );
  return { ...state, reload, setData };
}
