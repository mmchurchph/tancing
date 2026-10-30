'use client';

import { ReactNode } from 'react';

import { Modal } from './Modal';
import { ModalBody } from './ModalBody';
import { ModalFooter } from './ModalFooter';

interface ConfirmModalProps {
  cancelLabel?: string;
  children: ReactNode;
  confirmLabel?: string;
  isError?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
}

export const ConfirmModal = ({
  cancelLabel = 'Cancel',
  children,
  confirmLabel,
  isError = false,
  isOpen,
  onClose,
  onConfirm,
}: ConfirmModalProps) => {
  const handleConfirm = () => {
    onConfirm?.();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalBody>{children}</ModalBody>
      <ModalFooter>
        {!isError && (
          <button type="button" onClick={onClose}>
            {cancelLabel}
          </button>
        )}
        <button type="button" onClick={handleConfirm}>
          {confirmLabel ?? (isError ? 'Close' : 'Confirm')}
        </button>
      </ModalFooter>
    </Modal>
  );
};
