import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { readRange } from '../utils/dateRange';

/** The chosen days live in the page address, so a refresh, the back button and a shared link keep them. */
export default function useDateRange() {
  const [params, setParams] = useSearchParams();
  const range = useMemo(() => readRange(params), [params]);

  const setRange = (next) => setParams((current) => {
    const updated = new URLSearchParams(current);
    ['range', 'from', 'to'].forEach((name) => updated.delete(name));
    Object.entries(next).forEach(([name, value]) => updated.set(name, value));
    return updated;
  }, { replace: true });

  return [range, setRange];
}
