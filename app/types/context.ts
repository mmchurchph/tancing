import { AdminDocument } from '@/types/admin';
import { AuditDocument } from '@/types/audit';
import { ConfigDocument } from '@/types/config';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMINS'; payload: AdminDocument[] }
  | { type: 'SET_AUDITS'; payload: AuditDocument[] }
  | { type: 'SET_CONFIGS'; payload: ConfigDocument[] }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  admins: AdminDocument[] | null;
  audits: AuditDocument[] | null;
  configs: ConfigDocument[] | null;
  officiants: OfficiantDocument[] | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
