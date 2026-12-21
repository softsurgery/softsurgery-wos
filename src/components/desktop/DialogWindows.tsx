"use client";

import React, { useEffect, useState } from "react";
import { FolderIcon, GlobeIcon, ShareBadgeIcon, WarningIcon } from "./icons";

interface GroupDialogProps {
  mode: "create" | "edit";
  initialName?: string;
  initialIsPublic?: boolean;
  onSubmit: (name: string, isPublic: boolean) => void;
  onCancel: () => void;
}

export function GroupDialog({
  mode,
  initialName = "",
  initialIsPublic = false,
  onSubmit,
  onCancel,
}: GroupDialogProps) {
  const [name, setName] = useState(initialName);
  const [isPublic, setIsPublic] = useState(initialIsPublic);

  useEffect(() => {
    setName(initialName);
    setIsPublic(initialIsPublic);
  }, [initialName, initialIsPublic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed, isPublic);
  };

  return (
    <div className="win98-modal-backdrop" onMouseDown={onCancel}>
      <div
        className="window win98-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "create" ? "New Group" : "Edit Group"}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="title-bar">
          <div className="win98-title-bar-left">
            <FolderIcon size={16} />
            <div className="title-bar-text">
              {mode === "create" ? "New Group" : "Group Properties"}
            </div>
          </div>
          <div className="title-bar-controls">
            <button type="button" aria-label="Close" onClick={onCancel} />
          </div>
        </div>
        <form className="window-body" onSubmit={handleSubmit}>
          <div className="win98-form-field">
            <label htmlFor="win98-group-name">Group name:</label>
            <input
              id="win98-group-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. News & Dashboards"
              autoFocus
              required
            />
          </div>

          <div className="win98-checkbox-row">
            <input
              id="win98-group-public"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <label htmlFor="win98-group-public">
              Publicly shareable (read-only link)
            </label>
          </div>

          <div className="win98-actions-row">
            <button type="submit" disabled={!name.trim()}>
              {mode === "create" ? "Create" : "OK"}
            </button>
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface UrlDialogProps {
  mode: "create" | "edit";
  initialName?: string;
  initialUrl?: string;
  initialPointToCenter?: boolean;
  onSubmit: (url: string, name: string, pointToCenter: boolean) => void;
  onCancel: () => void;
}

export function UrlDialog({
  mode,
  initialName = "",
  initialUrl = "",
  initialPointToCenter = false,
  onSubmit,
  onCancel,
}: UrlDialogProps) {
  const [name, setName] = useState(initialName);
  const [url, setUrl] = useState(initialUrl);
  const [pointToCenter, setPointToCenter] = useState(initialPointToCenter);

  useEffect(() => {
    setName(initialName);
    setUrl(initialUrl);
    setPointToCenter(initialPointToCenter);
  }, [initialName, initialUrl, initialPointToCenter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let trimmedUrl = url.trim();
    if (!trimmedUrl) return;
    if (
      !trimmedUrl.startsWith("http://") &&
      !trimmedUrl.startsWith("https://")
    ) {
      trimmedUrl = `https://${trimmedUrl}`;
    }
    const finalName = name.trim() || trimmedUrl;
    onSubmit(trimmedUrl, finalName, pointToCenter);
  };

  return (
    <div className="win98-modal-backdrop" onMouseDown={onCancel}>
      <div
        className="window win98-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "create" ? "Add URL" : "Edit URL"}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="title-bar">
          <div className="win98-title-bar-left">
            <GlobeIcon size={16} />
            <div className="title-bar-text">
              {mode === "create" ? "Add Website URL" : "URL Properties"}
            </div>
          </div>
          <div className="title-bar-controls">
            <button type="button" aria-label="Close" onClick={onCancel} />
          </div>
        </div>
        <form className="window-body" onSubmit={handleSubmit}>
          <div className="win98-form-field">
            <label htmlFor="win98-url-address">Address (URL):</label>
            <input
              id="win98-url-address"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              autoFocus
              required
            />
          </div>

          <div className="win98-form-field">
            <label htmlFor="win98-url-name">Display name:</label>
            <input
              id="win98-url-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Optional friendly label"
            />
          </div>

          <div className="win98-checkbox-row">
            <input
              id="win98-url-center"
              type="checkbox"
              checked={pointToCenter}
              onChange={(e) => setPointToCenter(e.target.checked)}
            />
            <label htmlFor="win98-url-center">
              Scroll preview to center
            </label>
          </div>

          <div className="win98-actions-row">
            <button type="submit" disabled={!url.trim()}>
              {mode === "create" ? "Add" : "OK"}
            </button>
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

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

interface ShareDialogProps {
  groupName: string;
  shareUuid: string;
  isPublic: boolean;
  onMakePublic?: () => void;
  onClose: () => void;
}

export function ShareDialog({
  groupName,
  shareUuid,
  isPublic,
  onMakePublic,
  onClose,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/share/${encodeURIComponent(shareUuid)}`
      : `/share/${encodeURIComponent(shareUuid)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="win98-modal-backdrop" onMouseDown={onClose}>
      <div
        className="window win98-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Share ${groupName}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="title-bar">
          <div className="win98-title-bar-left">
            <ShareBadgeIcon size={12} />
            <div className="title-bar-text">Share — {groupName}</div>
          </div>
          <div className="title-bar-controls">
            <button type="button" aria-label="Close" onClick={onClose} />
          </div>
        </div>
        <div className="window-body">
          {!isPublic ? (
            <>
              <p style={{ margin: "0 0 8px 0" }}>
                This group is currently <strong>Private</strong>. Enable public
                sharing to let anyone view it in read-only mode.
              </p>
              <div className="win98-actions-row">
                {onMakePublic && (
                  <button type="button" onClick={onMakePublic}>
                    Make Public
                  </button>
                )}
                <button type="button" onClick={onClose}>
                  Close
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="win98-form-field">
                <label htmlFor="win98-share-url">
                  Read-only share link:
                </label>
                <input
                  id="win98-share-url"
                  type="text"
                  value={shareUrl}
                  readOnly
                  onFocus={(e) => e.currentTarget.select()}
                />
              </div>
              <div className="win98-actions-row">
                <button type="button" onClick={handleCopy}>
                  {copied ? "Copied!" : "Copy Link"}
                </button>
                <button type="button" onClick={onClose}>
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
