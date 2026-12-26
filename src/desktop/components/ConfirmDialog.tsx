"use client";

import React from "react";
import { WarningIcon } from "./icons";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Yes",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div className="win98-modal-backdrop" onMouseDown={onCancel}>
      <div
        className="window win98-modal-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="title-bar">
          <div className="win98-title-bar-left">
            <div className="title-bar-text">{title}</div>
          </div>
          <div className="title-bar-controls">
            <button type="button" aria-label="Close" onClick={onCancel} />
          </div>
        </div>
        <div className="window-body">
          <div className="win98-dialog-body">
            <WarningIcon size={32} />
            <p style={{ margin: 0, lineHeight: 1.4 }}>{message}</p>
          </div>
          <div className="win98-actions-row">
            <button type="button" onClick={onConfirm} autoFocus>
              {confirmLabel}
            </button>
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
