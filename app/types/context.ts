import { AdminDocument } from '@/types/admin';
import { ConfigDocument } from '@/types/config';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMINS'; payload: AdminDocument[] }
  | { type: 'SET_CONFIGS'; payload: ConfigDocument[] }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  admins: AdminDocument[] | null;
  configs: ConfigDocument[] | null;
  officiants: OfficiantDocument[] | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
