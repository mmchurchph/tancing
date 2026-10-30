import React from 'react';

import { OfficiantDocument } from '@mmchurchph/models';

export type AppAction = { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  officiants: OfficiantDocument[] | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
