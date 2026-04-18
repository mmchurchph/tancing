import { AppState } from '@/types/context';

export const INITIAL_STATE: AppState = {
  modal: {
    isOpen: false,
    isError: false,
    content: null,
    onConfirm: null,
  },
  officiants: null,
};
