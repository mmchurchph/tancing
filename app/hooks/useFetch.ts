import { useCallback, useState } from 'react';

const parseErrorMessage = async (response: Response, fallback: string): Promise<string> => {
  try {
    const { error } = await response.json();
    return error ?? fallback;
  } catch {
    return fallback;
  }
};

export const useFetch = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDelete = useCallback(async (url: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(url, { method: 'DELETE' });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response, 'DELETE request failed'));
      }

      return await response.json();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'DELETE request failed');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []) as <T>(url: string) => Promise<T | null>;

  const fetchGet = useCallback(async (url: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response, 'GET request failed'));
      }

      return await response.json();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GET request failed');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []) as <T>(url: string) => Promise<T | null>;

  const fetchGetList = useCallback(async (url: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response, 'GET request failed'));
      }

      return await response.json();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GET request failed');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []) as <T>(url: string) => Promise<T[]>;

  const fetchPatch = useCallback(async <T>(url: string, payload: Partial<T>) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
      });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response, 'PATCH request failed'));
      }

      return (await response.json()) as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PATCH request failed');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []) as <T>(url: string, payload: Partial<T>) => Promise<T | null>;

  const fetchPost = useCallback(async <T>(url: string, payload: { payload: Partial<T> }) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response, 'POST request failed'));
      }

      return (await response.json()) as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'POST request failed');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []) as <T>(url: string, payload: { payload: Partial<T> }) => Promise<T | null>;

  return {
    isLoading,
    error,
    fetchDelete,
    fetchGet,
    fetchGetList,
    fetchPatch,
    fetchPost,
  };
};
