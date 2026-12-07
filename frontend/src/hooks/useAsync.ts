import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../types';

interface AsyncState<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
}

/** اجرای یک درخواست async با نگهداری وضعیت loading/error و جلوگیری از پاسخ‌های کهنه */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null, loading: true });
  const run = useRef(0);

  const execute = useCallback(() => {
    const id = ++run.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => id === run.current && setState({ data, error: null, loading: false }))
      .catch((e) => {
        if (id !== run.current) return;
        const error = e instanceof ApiError ? e : new ApiError(0, 'UNKNOWN', 'خطایی رخ داد. دوباره تلاش کنید.');
        setState((s) => ({ data: s.data, error, loading: false }));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    execute();
    return () => {
      run.current++;
    };
  }, [execute]);

  return { ...state, reload: execute };
}
