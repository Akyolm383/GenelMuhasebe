import React, { useEffect, useRef } from 'react';

export interface ModalDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly ariaLabelledBy?: string;
  readonly ariaLabel?: string;
  readonly maxWidthClass?: string;
  readonly children: React.ReactNode;
}

/**
 * Accessible native <dialog> modal wrapper following Modern Web Guidance:
 * - Uses showModal() for top-layer rendering, inert background, focus return, and Esc dismiss
 * - Supports closedby="any" with a pointer-geometry light-dismiss fallback for Safari
 * - Prevents background scroll chaining via CSS overscroll-behavior: contain
 */
export const ModalDialog: React.FC<ModalDialogProps> = ({
  isOpen,
  onClose,
  ariaLabelledBy,
  ariaLabel,
  maxWidthClass = 'max-w-xl',
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (isOpen) {
        onClose();
      }
    };

    // Pointer-geometry light-dismiss fallback for browsers without closedby="any"
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={`studio-dialog ${maxWidthClass}`}
    >
      <div className="bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        {children}
      </div>
    </dialog>
  );
};
