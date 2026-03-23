import { useState, useCallback, useRef } from 'react';

type ApiFunction<T, Args extends any[]> = (...args: [...Args, AbortSignal?]) => Promise<T>;

export function useApi<T, Args extends any[]>(apiFunc: ApiFunction<T, Args>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isPending, setIsPending] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const execute = useCallback(async (...args: Args) => {
    // Cancel previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsPending(true);
    setError(null);

    try {
      const result = await apiFunc(...args, abortController.signal);
      if (!abortController.signal.aborted) {
        setData(result);
        setIsPending(false);
      }
      return result;
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Request aborted');
      } else {
        setError(err);
        setIsPending(false);
      }
      throw err;
    }
  }, [apiFunc]);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    data,
    error,
    isPending,
    execute,
    cancel
  };
}
