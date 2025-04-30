import { useCallback, useState } from 'react';

interface State {
  payload: string | null;
  isFetched: boolean;
  isLoading: boolean;
}

const initialState = {
  payload: null,
  isFetched: false,
  isLoading: false,
};

export const useApi = (url: string) => {
  const [data, setData] = useState<State>(initialState);

  const fetchDelete = useCallback(
    async (id: string) => {
      setData(prev => ({
        ...prev,
        payload: id,
        isFetched: false,
        isLoading: true,
      }));

      try {
        const res = await fetch(`${url}/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          payload: null,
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
      const payloadString = JSON.stringify(payload);

      setData(prev => ({
        ...prev,
        payload: payloadString,
        isFetched: false,
        isLoading: true,
      }));

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: payloadString,
        });

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          payload: null,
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
    fetchDelete,
    fetchGet,
    fetchPost,
  };
};
