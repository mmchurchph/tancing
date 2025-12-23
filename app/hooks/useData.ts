import { useCallback, useContext } from 'react';

import { AppContext } from '@/lib/context';
import { AdminDocument } from '@/types/admin';
import { OfficiantDocument } from '@/types/officiant';

export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  const updateStateAdmins = useCallback(
    (admins: AdminDocument[]) => {
      dispatch({ type: 'SET_ADMINS', payload: admins });
    },
    [dispatch]
  );

  const updateStateOfficiants = useCallback(
    (officiants: OfficiantDocument[]) => {
      dispatch({ type: 'SET_OFFICIANTS', payload: officiants });
    },
    [dispatch]
  );

  return {
    ...state,
    updateStateAdmins,
    updateStateOfficiants,
  };
};
