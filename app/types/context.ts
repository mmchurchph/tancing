import { AdminDocument } from '@/types/admin';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMINS'; payload: AdminDocument[] }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  admins: AdminDocument[] | null;
  officiants: OfficiantDocument[] | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
