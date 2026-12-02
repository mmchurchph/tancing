import { useCallback, useState } from 'react';

/**
 * The outcome of a request: its data, or an error message to show the user.
 */
export type FetchResult<T> =
  { ok: true; data: T } | { ok: false; error: string };

const GENERIC_ERROR = 'Please try again later.';

// Expected errors (4xx) carry a message written for the user. Anything else
// (5xx, a network failure) gets a generic one.
const getErrorMessage = async (response: Response): Promise<string> => {
  if (response.status >= 500) return GENERIC_ERROR;

  try {
    const { error } = await response.json();

    return typeof error === 'string' ? error : GENERIC_ERROR;
  } catch {
    return GENERIC_ERROR;
  }
};

const jsonInit = (method: string, payload: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ payload }),
});

/**
 * Sends requests to the app's API routes. Each call resolves to a
 * {@link FetchResult} instead of throwing.
 */
export const useFetch = () => {
  const [isLoading, setIsLoading] = useState(false);

  const request = useCallback(
    async <T>(url: string, init?: RequestInit): Promise<FetchResult<T>> => {
      setIsLoading(true);

      try {
        const response = await fetch(url, init);

        if (!response.ok) {
          return { ok: false, error: await getErrorMessage(response) };
        }

        return { ok: true, data: (await response.json()) as T };
      } catch {
        return { ok: false, error: GENERIC_ERROR };
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const fetchDelete = useCallback(
    <T>(url: string) => request<T>(url, { method: 'DELETE' }),
    [request],
  );

  const fetchGet = useCallback(<T>(url: string) => request<T>(url), [request]);

  const fetchPatch = useCallback(
    <T, P = Partial<T>>(url: string, payload: P) =>
      request<T>(url, jsonInit('PATCH', payload)),
    [request],
  );

  const fetchPost = useCallback(
    <T, P = Partial<T>>(url: string, payload: P) =>
      request<T>(url, jsonInit('POST', payload)),
    [request],
  );

  return {
    isLoading,
    fetchDelete,
    fetchGet,
    fetchPatch,
    fetchPost,
  };
};
