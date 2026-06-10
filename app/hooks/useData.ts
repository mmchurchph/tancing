import { useCallback, useContext } from 'react';

import { OfficiantDocument } from '@mmchurchph/models';

import { AppContext } from '@/lib/context';
import { ModalState } from '@/types/modal';

export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  const updateStateModal = useCallback(
    (modal: Partial<ModalState>) =>
      dispatch({ type: 'SET_MODAL', payload: modal }),
    [dispatch],
  );

  const updateStateOfficiants = useCallback(
    (officiants: OfficiantDocument[]) =>
      dispatch({ type: 'SET_OFFICIANTS', payload: officiants }),
    [dispatch],
  );

  return {
    ...state,
    updateStateModal,
    updateStateOfficiants,
  };
};
