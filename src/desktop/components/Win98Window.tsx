"use client";

import React, { useEffect, useRef, useState } from "react";

export interface WindowPosition {
  x: number;
  y: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

type ResizeDirection = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const RESIZE_HANDLES: ResizeDirection[] = [
  "n",
  "s",
  "e",
  "w",
  "ne",
  "nw",
  "se",
  "sw",
];

const MIN_WIDTH = 260;
const MIN_HEIGHT = 160;

interface DragState {
  mode: "move";
  offsetX: number;
  offsetY: number;
}

interface ResizeState {
  mode: "resize";
  direction: ResizeDirection;
  startX: number;
  startY: number;
  startPos: WindowPosition;
  startSize: WindowSize;
}

type InteractionState = DragState | ResizeState;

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
  onResize: (id: string, pos: WindowPosition, size: WindowSize) => void;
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
  onResize,
  onMinimize,
  onToggleMaximize,
  onClose,
  statusFields,
  scrollableBody = false,
  children,
}: Win98WindowProps) {
  const interactionRef = useRef<InteractionState | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const interaction = interactionRef.current;
      if (!interaction || isMaximized) return;

      const bounds = desktopRef.current?.getBoundingClientRect();
      const boundsWidth = bounds ? bounds.width : window.innerWidth;
      const boundsHeight = bounds ? bounds.height : window.innerHeight;

      if (interaction.mode === "move") {
        const maxX = Math.max(0, boundsWidth - 120);
        const maxY = Math.max(0, boundsHeight - 48);

        const nextX = Math.min(
          Math.max(0, event.clientX - interaction.offsetX),
          maxX,
        );
        const nextY = Math.min(
          Math.max(0, event.clientY - interaction.offsetY),
          maxY,
        );

        onMove(id, { x: nextX, y: nextY });
        return;
      }

      const { direction, startX, startY, startPos, startSize } = interaction;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;

      let nextLeft = startPos.x;
      let nextTop = startPos.y;
      let nextWidth = startSize.width;
      let nextHeight = startSize.height;

      if (direction.includes("e")) {
        const maxWidth = Math.max(MIN_WIDTH, boundsWidth - startPos.x);
        nextWidth = Math.min(Math.max(MIN_WIDTH, startSize.width + dx), maxWidth);
      }

      if (direction.includes("s")) {
        const maxHeight = Math.max(MIN_HEIGHT, boundsHeight - startPos.y);
        nextHeight = Math.min(
          Math.max(MIN_HEIGHT, startSize.height + dy),
          maxHeight,
        );
      }

      if (direction.includes("w")) {
        const rightEdge = startPos.x + startSize.width;
        const proposedLeft = Math.min(
          Math.max(0, startPos.x + dx),
          rightEdge - MIN_WIDTH,
        );
        nextLeft = proposedLeft;
        nextWidth = rightEdge - proposedLeft;
      }

      if (direction.includes("n")) {
        const bottomEdge = startPos.y + startSize.height;
        const proposedTop = Math.min(
          Math.max(0, startPos.y + dy),
          bottomEdge - MIN_HEIGHT,
        );
        nextTop = proposedTop;
        nextHeight = bottomEdge - proposedTop;
      }

      onResize(
        id,
        { x: nextLeft, y: nextTop },
        { width: nextWidth, height: nextHeight },
      );
    };

    const handlePointerUp = () => {
      if (!interactionRef.current) return;
      interactionRef.current = null;
      setIsInteracting(false);
      document.body.classList.remove("win98-interacting");
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.body.classList.remove("win98-interacting");
    };
  }, [desktopRef, id, isMaximized, onMove, onResize]);

  const handleTitleBarPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (event.button !== 0) return;
    onFocus(id);
    if (isMaximized) return;
    if ((event.target as HTMLElement).closest("button")) return;

    interactionRef.current = {
      mode: "move",
      offsetX: event.clientX - position.x,
      offsetY: event.clientY - position.y,
    };
    setIsInteracting(true);
    document.body.classList.add("win98-interacting");
  };

  const handleResizePointerDown = (
    direction: ResizeDirection,
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (event.button !== 0 || isMaximized) return;
    event.preventDefault();
    event.stopPropagation();
    onFocus(id);

    interactionRef.current = {
      mode: "resize",
      direction,
      startX: event.clientX,
      startY: event.clientY,
      startPos: { ...position },
      startSize: { ...size },
    };
    setIsInteracting(true);
    document.body.classList.add("win98-interacting");
  };

  return (
    <div
      className={`window win98-window${isMaximized ? " is-maximized" : ""}${
        isInteracting ? " is-interacting" : ""
      }`}
      style={
        isMaximized
          ? { zIndex }
          : {
              left: `${position.x}px`,
              top: `${position.y}px`,
              width: `${size.width}px`,
              height: `${size.height}px`,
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

      {!isMaximized && (
        <>
          <div className="win98-resize-grip" aria-hidden="true" />
          {RESIZE_HANDLES.map((direction) => (
            <div
              key={direction}
              className={`win98-resize-handle win98-resize-${direction}`}
              onPointerDown={(event) => handleResizePointerDown(direction, event)}
              aria-hidden="true"
            />
          ))}
        </>
      )}
    </div>
  );
}
