import { useContext } from 'react';

import { AppContext } from '@/lib/context';

import { AdminDocument } from '@mmchurchph/models';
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

  const updateStateAdmins = (admins: AdminDocument[]) =>
    dispatch({ type: 'SET_ADMINS', payload: admins });

  const updateStateAudits = (audits: AuditDocument[]) =>
    dispatch({ type: 'SET_AUDITS', payload: audits });

  const updateStateConfigs = (configs: ConfigDocument[]) =>
    dispatch({ type: 'SET_CONFIGS', payload: configs });

  const updateStateModal = (modal: Partial<ModalState>) =>
    dispatch({ type: 'SET_MODAL', payload: modal });

  const updateStateOfficiants = (officiants: OfficiantDocument[]) =>
    dispatch({ type: 'SET_OFFICIANTS', payload: officiants });

  return {
    ...state,
    updateStateAdmins,
    updateStateAudits,
    updateStateConfigs,
    updateStateModal,
    updateStateOfficiants,
  };
};
