import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { toMessage } from '@/utils/errors';

/**
 * Runs `load` every time the screen gets focus (so data saved in a form shows
 * up when the user comes back) and whenever `load` changes. `reload()` runs it
 * again on demand, e.g. after deleting something.
 *
 * `load` must be memoized with useCallback, with the ids it depends on.
 */
export function useFocusData<T>(load: () => Promise<T>, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Each request gets a number. Answers from older requests are ignored.
  const lastRequest = useRef(0);

  const reload = useCallback(() => {
    const request = ++lastRequest.current;
    const isCurrent = () => request === lastRequest.current;

    setLoading(true);
    setError(null);
    load()
      .then((result) => {
        if (isCurrent()) setData(result);
      })
      .catch((err: unknown) => {
        if (isCurrent()) setError(toMessage(err));
      })
      .finally(() => {
        if (isCurrent()) setLoading(false);
      });
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      reload();
      // Leaving the screen makes any request still running "old".
      return () => {
        lastRequest.current++;
      };
    }, [reload]),
  );

  return { data, loading, error, reload };
}
