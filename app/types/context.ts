import React from 'react';

import { OfficiantDocument } from '@mmchurchph/models';

import { ModalState } from '@/types/modal';

export type AppAction =
  | { type: 'SET_MODAL'; payload: Partial<ModalState> }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  modal: Partial<ModalState>;
  officiants: OfficiantDocument[] | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
