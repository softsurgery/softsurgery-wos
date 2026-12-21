"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCheckFrameableQuery } from "@/api/queries";
import { GlobeIcon } from "@/desktop/components/icons";

const DESKTOP_WIDTH = 1280;
const DESKTOP_HEIGHT = 800;

interface UrlPreviewCardProps {
  url: string;
  name: string;
  pointToCenter?: boolean;
  isReadOnly?: boolean;
  refreshKey?: number;
  onOpen: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function UrlPreviewCard({
  url,
  name,
  pointToCenter,
  isReadOnly,
  refreshKey = 0,
  onOpen,
  onEdit,
  onDelete,
}: UrlPreviewCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);

  const {
    data: frameableData,
    isPending,
    isError,
  } = useCheckFrameableQuery(url);

  const useProxy = isError
    ? true
    : frameableData
      ? !frameableData.frameable
      : false;

  const iframeSrc = useProxy
    ? `/api/proxy?url=${encodeURIComponent(url)}`
    : url;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScale = () => {
      const { width } = container.getBoundingClientRect();
      if (width > 0) {
        setScale(Math.max(0.1, width / DESKTOP_WIDTH));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !pointToCenter || isPending || useProxy) return;

    const timer = window.setTimeout(() => {
      container.scrollTop =
        container.scrollHeight / 2 - container.clientHeight / 2;
    }, 150);

    return () => window.clearTimeout(timer);
  }, [isPending, pointToCenter, useProxy]);

  let hostLabel = url;
  try {
    hostLabel = new URL(url).hostname;
  } catch {
    // keep raw url
  }

  return (
    <div className="win98-preview-card">
      <div className="win98-preview-header">
        <div
          className="win98-preview-title"
          onClick={onOpen}
          title={`${name} (${url})`}
        >
          <GlobeIcon size={12} />
          <span>{name || hostLabel}</span>
        </div>
        <div className="win98-preview-actions">
          <button
            type="button"
            className="win98-mini-btn"
            title="Open in Browser window"
            aria-label={`Open ${name}`}
            onClick={onOpen}
          >
            ↗
          </button>
          {!isReadOnly && onEdit && (
            <button
              type="button"
              className="win98-mini-btn"
              title="Edit URL"
              aria-label={`Edit ${name}`}
              onClick={onEdit}
            >
              ✎
            </button>
          )}
          {!isReadOnly && onDelete && (
            <button
              type="button"
              className="win98-mini-btn"
              title="Delete URL"
              aria-label={`Delete ${name}`}
              onClick={onDelete}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className="win98-preview-frame-wrap"
        onClick={onOpen}
        title="Click to open full view"
      >
        {isPending ? (
          <div className="win98-preview-loading">
            <div className="win98-loading-bar" aria-hidden="true" />
            <span>Connecting to {hostLabel}...</span>
          </div>
        ) : (
          <iframe
            key={`${iframeSrc}-${refreshKey}`}
            src={iframeSrc}
            title={name || url}
            className="win98-preview-iframe-scaler"
            style={{
              width: `${DESKTOP_WIDTH}px`,
              height: `${DESKTOP_HEIGHT}px`,
              transform: `scale(${scale})`,
            }}
            sandbox="allow-scripts allow-same-origin allow-forms"
            loading="lazy"
          />
        )}
      </div>

      <div className="win98-preview-footer">
        <span className="win98-preview-url" title={url}>
          {hostLabel}
        </span>
        <span className="win98-badge">
          {isPending ? "Checking" : useProxy ? "Proxied" : "Direct"}
        </span>
      </div>
    </div>
  );
}
