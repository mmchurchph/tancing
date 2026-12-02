'use client';

import { ConfirmModal } from './ConfirmModal';

interface ErrorModalProps {
  /** The message to show. The modal is open while it isn't null. */
  message: string | null;
  onClose: () => void;
}

/** A {@link ConfirmModal} with a single Close button, showing an error. */
export const ErrorModal = ({ message, onClose }: ErrorModalProps) => {
  return (
    <ConfirmModal isOpen={!!message} isError onClose={onClose}>
      <p>{message}</p>
    </ConfirmModal>
  );
};
