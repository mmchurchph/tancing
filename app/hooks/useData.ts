import { useCallback, useContext } from 'react';

import { AppContext } from '@/lib/context';

import { AdminDocument } from '@/types/admin';
import { AuditDocument } from '@/types/audit';
import { ConfigDocument } from '@/types/config';
import { ModalState } from '@/types/modal';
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
    [dispatch],
  );

  const updateStateAudits = useCallback(
    (audits: AuditDocument[]) => {
      dispatch({ type: 'SET_AUDITS', payload: audits });
    },
    [dispatch],
  );

  const updateStateConfigs = useCallback(
    (configs: ConfigDocument[]) => {
      dispatch({ type: 'SET_CONFIGS', payload: configs });
    },
    [dispatch],
  );

  const updateStateModal = useCallback(
    (modal: Partial<ModalState>) => {
      dispatch({ type: 'SET_MODAL', payload: modal });
    },
    [dispatch],
  );

  const updateStateOfficiants = useCallback(
    (officiants: OfficiantDocument[]) => {
      dispatch({ type: 'SET_OFFICIANTS', payload: officiants });
    },
    [dispatch],
  );

  return {
    ...state,
    updateStateAdmins,
    updateStateAudits,
    updateStateConfigs,
    updateStateModal,
    updateStateOfficiants,
  };
};
