import { AppAction, AppState } from '@/types/context';

export const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_MODAL':
      return {
        ...state,
        modal: { ...state.modal, ...action.payload },
      };
    case 'SET_OFFICIANTS':
      return {
        ...state,
        officiants: action.payload,
      };
    default:
      return state;
  }
};
