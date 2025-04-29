import { useCallback, useState } from 'react';

interface State {
  isFetched: boolean;
  isLoading: boolean;
}

const initialState = {
  isFetched: false,
  isLoading: false,
};

export const useApi = (url: string) => {
  const [data, setData] = useState<State>(initialState);

  const fetchGet = useCallback(async () => {
    setData(prev => ({
      ...prev,
      isFetched: false,
      isLoading: true,
    }));

    try {
      const res = await fetch(url);

      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

      const response = await res.json();

      setData(prev => ({
        ...prev,
        isFetched: true,
        isLoading: false,
      }));

      return response;
    } catch (error) {
      console.error(error);
    }
  }, [url]);

  const fetchPost = useCallback(
    async (payload: Record<string, string>) => {
      setData(prev => ({
        ...prev,
        isFetched: false,
        isLoading: true,
      }));

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          isFetched: true,
          isLoading: false,
        }));

        return response;
      } catch (error) {
        console.error(error);
      }
    },
    [url]
  );

  return {
    ...data,
    fetchGet,
    fetchPost,
  };
};
