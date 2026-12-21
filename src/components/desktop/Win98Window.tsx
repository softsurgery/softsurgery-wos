"use client";

import React, { useEffect, useRef } from "react";

export interface WindowPosition {
  x: number;
  y: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

interface Win98WindowProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  position: WindowPosition;
  size: WindowSize;
  zIndex: number;
  isActive: boolean;
  isMaximized: boolean;
  desktopRef: React.RefObject<HTMLDivElement | null>;
  onFocus: (id: string) => void;
  onMove: (id: string, pos: WindowPosition) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize: (id: string) => void;
  onClose: (id: string) => void;
  statusFields?: React.ReactNode[];
  scrollableBody?: boolean;
  children: React.ReactNode;
}

export function Win98Window({
  id,
  title,
  icon,
  position,
  size,
  zIndex,
  isActive,
  isMaximized,
  desktopRef,
  onFocus,
  onMove,
  onMinimize,
  onToggleMaximize,
  onClose,
  statusFields,
  scrollableBody = false,
  children,
}: Win98WindowProps) {
  const dragOffsetRef = useRef<WindowPosition | null>(null);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!dragOffsetRef.current || isMaximized) return;

      const bounds = desktopRef.current?.getBoundingClientRect();
      const maxX = bounds ? Math.max(0, bounds.width - 120) : window.innerWidth;
      const maxY = bounds
        ? Math.max(0, bounds.height - 48)
        : window.innerHeight;

      const nextX = Math.min(
        Math.max(0, event.clientX - dragOffsetRef.current.x),
        maxX,
      );
      const nextY = Math.min(
        Math.max(0, event.clientY - dragOffsetRef.current.y),
        maxY,
      );

      onMove(id, { x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      dragOffsetRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [desktopRef, id, isMaximized, onMove]);

  const handleTitleBarPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    onFocus(id);
    if (isMaximized) return;
    if ((event.target as HTMLElement).closest("button")) return;

    dragOffsetRef.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    };
  };

  return (
    <div
      className={`window win98-window${isMaximized ? " is-maximized" : ""}`}
      style={
        isMaximized
          ? { zIndex }
          : {
              left: `${position.x}px`,
              top: `${position.y}px`,
              width: `${size.width}px`,
              height: `${size.height}px`,
              maxWidth: "calc(100% - 8px)",
              maxHeight: "calc(100% - 8px)",
              zIndex,
            }
      }
      onMouseDown={() => onFocus(id)}
      role="dialog"
      aria-label={title}
    >
      <div
        className={`title-bar${isActive ? "" : " inactive"}`}
        onPointerDown={handleTitleBarPointerDown}
        onDoubleClick={() => onToggleMaximize(id)}
      >
        <div className="win98-title-bar-left">
          {icon}
          <div className="title-bar-text">{title}</div>
        </div>
        <div className="title-bar-controls">
          <button
            type="button"
            aria-label="Minimize"
            onClick={() => onMinimize(id)}
          />
          <button
            type="button"
            aria-label={isMaximized ? "Restore" : "Maximize"}
            onClick={() => onToggleMaximize(id)}
          />
          <button
            type="button"
            aria-label="Close"
            onClick={() => onClose(id)}
          />
        </div>
      </div>

      <div
        className={`window-body win98-window-body${
          scrollableBody ? " is-scrollable" : ""
        }`}
      >
        {children}
      </div>

      {statusFields && statusFields.length > 0 && (
        <div className="status-bar">
          {statusFields.map((field, index) => (
            <p key={index} className="status-bar-field">
              {field}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
