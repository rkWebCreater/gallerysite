/** ネイティブ <dialog> を使った共通モーダル枠：Escape/フォーカストラップと背景クリック閉じを統一する */
import React, { useEffect, useRef } from 'react';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import { CloseIcon } from './Icons';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  closeLabel: string;
  meta: React.ReactNode;
  dialogClassName?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  titleId,
  closeLabel,
  meta,
  dialogClassName,
  innerClassName,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // モーダル内部から背景へドラッグして離した誤操作で閉じないよう、押下開始位置を記録する
  const pointerDownOnBackdropRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    pointerDownOnBackdropRef.current = e.target === dialogRef.current;
  };

  const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const shouldClose =
      pointerDownOnBackdropRef.current && e.target === dialogRef.current;
    pointerDownOnBackdropRef.current = false;
    if (shouldClose) {
      onClose();
    }
  };

  const handleNativeClose = () => {
    if (open) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={cx(primitives.dialog, dialogClassName)}
      aria-labelledby={titleId}
      onClose={handleNativeClose}
      onPointerDown={handlePointerDown}
      onPointerCancel={() => {
        pointerDownOnBackdropRef.current = false;
      }}
      onClick={handleClick}
    >
      {open && (
        <div className={innerClassName}>
          <header className={primitives.dialogHeader}>
            <div className={primitives.dialogMeta}>{meta}</div>
            <button
              type="button"
              className={primitives.dialogClose}
              onClick={onClose}
              aria-label={closeLabel}
            >
              <span>Close</span>
              <CloseIcon />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
};
