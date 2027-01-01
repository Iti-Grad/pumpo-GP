import { useEffect, useState } from 'react';

/**
 * Loads data again whenever the key changes, and ignores answers to an older key.
 * While loading, `data` still holds the previous answer: check `isLoading` before showing it as current.
 */
export default function useFetched(key, load) {
  const [state, setState] = useState({ key: null, data: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  const current = `${key}#${attempt}`;

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => { if (!cancelled) setState({ key: current, data, failed: false }); })
      .catch(() => { if (!cancelled) setState({ key: current, data: null, failed: true }); });
    return () => { cancelled = true; };
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  const isLoading = state.key !== current;
  return { data: state.data, isLoading, failed: !isLoading && state.failed, retry: () => setAttempt((count) => count + 1) };
}
