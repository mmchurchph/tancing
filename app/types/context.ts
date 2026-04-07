import { AdminDocument } from '@mmchurchph/models';
import { AuditDocument } from '@/types/audit';
import { ConfigDocument } from '@/types/config';
import { ModalState } from '@/types/modal';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMINS'; payload: AdminDocument[] }
  | { type: 'SET_AUDITS'; payload: AuditDocument[] }
  | { type: 'SET_CONFIGS'; payload: ConfigDocument[] }
  | { type: 'SET_MODAL'; payload: Partial<ModalState> }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  admins: AdminDocument[] | null;
  audits: AuditDocument[] | null;
  configs: ConfigDocument[] | null;
  modal: Partial<ModalState>;
  officiants: OfficiantDocument[] | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
