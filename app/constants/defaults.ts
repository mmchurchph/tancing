import { AppState } from '@/types/context';

export const INITIAL_STATE: AppState = {
  admins: null,
  audits: null,
  configs: null,
  modal: {
    isOpen: false,
    isError: false,
    content: null,
    onConfirm: null,
  },
  officiants: null,
};
