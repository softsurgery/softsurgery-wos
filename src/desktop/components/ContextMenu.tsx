"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

export type ContextMenuItem =
  | {
      type?: "action";
      id: string;
      label: string;
      icon?: React.ReactNode;
      bold?: boolean;
      disabled?: boolean;
      onClick: () => void;
    }
  | {
      type: "separator";
      id: string;
    };

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ left: x, top: y });

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxLeft = Math.max(4, window.innerWidth - rect.width - 4);
    const maxTop = Math.max(4, window.innerHeight - rect.height - 32);
    setCoords({
      left: Math.min(Math.max(4, x), maxLeft),
      top: Math.min(Math.max(4, y), maxTop),
    });
  }, [x, y, items.length]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const handleResize = () => onClose();

    window.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className="win98-context-menu"
      role="menu"
      style={{ left: `${coords.left}px`, top: `${coords.top}px` }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {items.map((item) => {
        if (item.type === "separator") {
          return (
            <div
              key={item.id}
              className="win98-context-menu-separator"
              role="separator"
            />
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            className={`win98-context-menu-item${item.bold ? " is-bold" : ""}`}
            onClick={() => {
              onClose();
              item.onClick();
            }}
          >
            <span className="win98-context-menu-icon">{item.icon}</span>
            <span className="win98-context-menu-label">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
