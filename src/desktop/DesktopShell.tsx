"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UrlEntry } from "@/types";
import { users as usersApi } from "@/api/users";
import {
  Win98Window,
  type WindowPosition,
  type WindowSize,
} from "./components/Win98Window";
import { BrowserWindowContent } from "./components/BrowserWindowContent";
import { ContextMenu, type ContextMenuItem } from "./components/ContextMenu";
import {
  AdminIcon,
  ComputerIcon,
  GlobeIcon,
  HelpIcon,
  KeyIcon,
  WindowsLogoIcon,
} from "./components/icons";
import { DESKTOP_APPS, getDesktopApp } from "./registry";
import {
  getPatternBackgroundImage,
  useDesktopSettings,
} from "./settings";
import type {
  DesktopAppContext,
  DesktopShellProps,
  DesktopWindow,
} from "./types";

const ICON_GRID_ORIGIN_X = 12;
const ICON_GRID_ORIGIN_Y = 12;
const ICON_CELL_WIDTH = 86;
const ICON_CELL_HEIGHT = 88;
const ICON_DRAG_THRESHOLD = 4;
const ICON_STORAGE_KEY = "softsurgery-web-os:icon-positions";

function getDefaultIconPosition(index: number): WindowPosition {
  return {
    x: ICON_GRID_ORIGIN_X,
    y: ICON_GRID_ORIGIN_Y + index * ICON_CELL_HEIGHT,
  };
}

function buildDefaultIconPositions(): Record<string, WindowPosition> {
  const positions: Record<string, WindowPosition> = {};
  DESKTOP_APPS.forEach((app, index) => {
    positions[app.id] = getDefaultIconPosition(index);
  });
  return positions;
}

function clampAndSnapIconPosition(
  pos: WindowPosition,
  bounds: DOMRect | undefined,
): WindowPosition {
  const maxX = bounds
    ? Math.max(ICON_GRID_ORIGIN_X, bounds.width - ICON_CELL_WIDTH)
    : Math.max(ICON_GRID_ORIGIN_X, pos.x);
  const maxY = bounds
    ? Math.max(ICON_GRID_ORIGIN_Y, bounds.height - ICON_CELL_HEIGHT)
    : Math.max(ICON_GRID_ORIGIN_Y, pos.y);

  const snappedCol = Math.round((pos.x - ICON_GRID_ORIGIN_X) / ICON_CELL_WIDTH);
  const snappedRow = Math.round(
    (pos.y - ICON_GRID_ORIGIN_Y) / ICON_CELL_HEIGHT,
  );

  const snappedX =
    ICON_GRID_ORIGIN_X + Math.max(0, snappedCol) * ICON_CELL_WIDTH;
  const snappedY =
    ICON_GRID_ORIGIN_Y + Math.max(0, snappedRow) * ICON_CELL_HEIGHT;

  return {
    x: Math.min(Math.max(ICON_GRID_ORIGIN_X, snappedX), maxX),
    y: Math.min(Math.max(ICON_GRID_ORIGIN_Y, snappedY), maxY),
  };
}

interface IconDragState {
  appId: string;
  startX: number;
  startY: number;
  originPos: WindowPosition;
  hasMoved: boolean;
}

type DesktopContextMenuState =
  | { kind: "desktop"; x: number; y: number }
  | { kind: "icon"; appId: string; x: number; y: number };

function renderWindowIcon(kind: string, size = 16) {
  if (kind === "browser") return <GlobeIcon size={size} />;
  const app = getDesktopApp(kind);
  return app ? app.renderIcon(size) : <ComputerIcon size={size} />;
}

function DesktopInner({
  userEmail,
  initialAppId,
  initialAppMaximize = false,
  launchParams: rawLaunchParams,
}: DesktopShellProps) {
  const desktopRef = useRef<HTMLDivElement>(null);
  const zCounterRef = useRef(20);
  const autoOpenedRef = useRef(false);

  const launchParams = useMemo(() => rawLaunchParams ?? {}, [rawLaunchParams]);

  const [selectedShortcut, setSelectedShortcut] = useState<string | null>(null);
  const [iconPositions, setIconPositions] = useState<
    Record<string, WindowPosition>
  >(() => buildDefaultIconPositions());
  const [draggingIconId, setDraggingIconId] = useState<string | null>(null);
  const iconDragRef = useRef<IconDragState | null>(null);
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] =
    useState<DesktopContextMenuState | null>(null);
  const [clock, setClock] = useState("");
  const { settings } = useDesktopSettings();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ICON_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Record<string, WindowPosition>;
      if (!parsed || typeof parsed !== "object") return;
      setIconPositions((prev) => {
        const next = { ...prev };
        DESKTOP_APPS.forEach((app) => {
          const entry = parsed[app.id];
          if (
            entry &&
            typeof entry.x === "number" &&
            typeof entry.y === "number"
          ) {
            next[app.id] = entry;
          }
        });
        return next;
      });
    } catch {
      // Ignore malformed storage entries
    }
  }, []);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const drag = iconDragRef.current;
      if (!drag) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.hasMoved && Math.hypot(dx, dy) < ICON_DRAG_THRESHOLD) {
        return;
      }

      if (!drag.hasMoved) {
        drag.hasMoved = true;
        setDraggingIconId(drag.appId);
        document.body.classList.add("win98-interacting");
      }

      const bounds = desktopRef.current?.getBoundingClientRect();
      const maxX = bounds ? Math.max(0, bounds.width - 78) : window.innerWidth;
      const maxY = bounds
        ? Math.max(0, bounds.height - 72)
        : window.innerHeight;

      const nextX = Math.min(Math.max(0, drag.originPos.x + dx), maxX);
      const nextY = Math.min(Math.max(0, drag.originPos.y + dy), maxY);

      setIconPositions((prev) => ({
        ...prev,
        [drag.appId]: { x: nextX, y: nextY },
      }));
    };

    const handlePointerUp = () => {
      const drag = iconDragRef.current;
      if (!drag) return;
      iconDragRef.current = null;
      setDraggingIconId(null);
      document.body.classList.remove("win98-interacting");

      if (!drag.hasMoved) return;

      const bounds = desktopRef.current?.getBoundingClientRect();
      setIconPositions((prev) => {
        const current = prev[drag.appId] ?? drag.originPos;
        const snapped = clampAndSnapIconPosition(current, bounds);
        const next = { ...prev, [drag.appId]: snapped };
        try {
          window.localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  useEffect(() => {
    const formatClock = () =>
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: !settings.clock24h,
      });

    setClock(formatClock());
    const interval = window.setInterval(() => {
      setClock(formatClock());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [settings.clock24h]);

  const getNextZ = useCallback(() => {
    zCounterRef.current += 1;
    return zCounterRef.current;
  }, []);

  const getCascadePosition = useCallback((index: number): WindowPosition => {
    const bounds = desktopRef.current?.getBoundingClientRect();
    const baseX = bounds && bounds.width > 760 ? 110 : 20;
    const baseY = 20;
    const step = (index % 6) * 26;
    return { x: baseX + step, y: baseY + step };
  }, []);

  const focusWindow = useCallback(
    (id: string) => {
      const nextZ = getNextZ();
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w,
        ),
      );
      setActiveWindowId(id);
    },
    [getNextZ],
  );

  const openWindow = useCallback(
    (
      spec: Omit<
        DesktopWindow,
        "zIndex" | "isMinimized" | "isMaximized" | "position"
      > & {
        position?: WindowPosition;
        isMaximized?: boolean;
      },
    ) => {
      const nextZ = getNextZ();
      setIsStartMenuOpen(false);
      setWindows((prev) => {
        const existing = prev.find((w) => w.id === spec.id);
        if (existing) {
          return prev.map((w) =>
            w.id === spec.id
              ? {
                  ...w,
                  title: spec.title,
                  zIndex: nextZ,
                  isMinimized: false,
                }
              : w,
          );
        }
        const position = spec.position ?? getCascadePosition(prev.length);
        return [
          ...prev,
          {
            ...spec,
            position,
            zIndex: nextZ,
            isMinimized: false,
            isMaximized: spec.isMaximized ?? false,
          },
        ];
      });
      setActiveWindowId(spec.id);
    },
    [getCascadePosition, getNextZ],
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)),
    );
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const toggleMaximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, isMaximized: !w.isMaximized } : w,
      ),
    );
  }, []);

  const moveWindow = useCallback((id: string, position: WindowPosition) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, position } : w)),
    );
  }, []);

  const resizeWindow = useCallback(
    (id: string, position: WindowPosition, size: WindowSize) => {
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, position, size } : w)),
      );
    },
    [],
  );

  const openApp = useCallback(
    (appId: string, maximize = false) => {
      const app = getDesktopApp(appId);
      if (!app) return;
      const bounds = desktopRef.current?.getBoundingClientRect();
      const width = bounds
        ? Math.min(app.defaultSize.width, Math.max(320, bounds.width - 130))
        : app.defaultSize.width;
      const height = bounds
        ? Math.min(app.defaultSize.height, Math.max(260, bounds.height - 50))
        : app.defaultSize.height;

      openWindow({
        id: `app:${app.id}`,
        kind: app.id,
        title: app.label,
        size: { width, height },
        isMaximized: maximize,
      });
    },
    [openWindow],
  );

  const openBrowserWindow = useCallback(
    (entry: UrlEntry) => {
      const bounds = desktopRef.current?.getBoundingClientRect();
      const width = bounds
        ? Math.min(920, Math.max(360, bounds.width - 90))
        : 840;
      const height = bounds
        ? Math.min(580, Math.max(340, bounds.height - 60))
        : 540;
      openWindow({
        id: `browser:${entry.url}`,
        kind: "browser",
        title: `${entry.name || entry.url} - Web Browser`,
        url: entry.url,
        size: { width, height },
      });
    },
    [openWindow],
  );

  useEffect(() => {
    if (!initialAppId || autoOpenedRef.current) return;
    autoOpenedRef.current = true;
    openApp(initialAppId, initialAppMaximize);
  }, [initialAppId, initialAppMaximize, openApp]);

  const handleDesktopMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget ||
      (event.target as HTMLElement).classList.contains("win98-icon-grid")
    ) {
      setSelectedShortcut(null);
      setIsStartMenuOpen(false);
      setContextMenu(null);
    }
  };

  const handleDesktopContextMenu = (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (
      event.target === event.currentTarget ||
      (event.target as HTMLElement).classList.contains("win98-icon-grid")
    ) {
      event.preventDefault();
      setSelectedShortcut(null);
      setIsStartMenuOpen(false);
      setContextMenu({
        kind: "desktop",
        x: event.clientX,
        y: event.clientY,
      });
    }
  };

  const arrangeIcons = useCallback(() => {
    const defaults = buildDefaultIconPositions();
    setIconPositions(defaults);
    try {
      window.localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(defaults));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const resetIconPosition = useCallback((appId: string) => {
    const index = DESKTOP_APPS.findIndex((a) => a.id === appId);
    if (index === -1) return;
    const defaultPos = getDefaultIconPosition(index);
    setIconPositions((prev) => {
      const next = { ...prev, [appId]: defaultPos };
      try {
        window.localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const buildContextMenuItems = (): ContextMenuItem[] => {
    if (!contextMenu) return [];

    if (contextMenu.kind === "icon") {
      const app = getDesktopApp(contextMenu.appId);
      if (!app) return [];
      return [
        {
          id: "open-icon",
          label: "Open",
          icon: app.renderIcon(16),
          bold: true,
          onClick: () => openApp(app.id),
        },
        { type: "separator", id: "sep-icon-1" },
        {
          id: "reset-icon",
          label: "Reset Position",
          onClick: () => resetIconPosition(app.id),
        },
      ];
    }

    const appLaunchItems: ContextMenuItem[] = DESKTOP_APPS.filter(
      (a) => a.showInStartMenu !== false,
    ).map((app) => ({
      id: `launch-${app.id}`,
      label: `Open ${app.label}`,
      icon: app.renderIcon(16),
      onClick: () => openApp(app.id),
    }));

    return [
      {
        id: "arrange-icons",
        label: "Arrange Icons",
        onClick: arrangeIcons,
      },
      {
        id: "refresh-desktop",
        label: "Refresh",
        onClick: () => window.location.reload(),
      },
      { type: "separator", id: "sep-apps" },
      ...appLaunchItems,
      {
        id: "help",
        label: "Help",
        icon: <HelpIcon size={16} />,
        onClick: () => openApp("help"),
      },
      {
        id: "admin",
        label: "Payload Admin",
        icon: <AdminIcon size={16} />,
        onClick: () => {
          window.location.href = "/admin";
        },
      },
      { type: "separator", id: "sep-auth" },
      userEmail
        ? {
            id: "logout",
            label: `Log Off (${userEmail})`,
            icon: <KeyIcon size={16} />,
            onClick: () => {
              void handleLogout();
            },
          }
        : {
            id: "login",
            label: "Sign In...",
            icon: <KeyIcon size={16} />,
            onClick: () => {
              window.location.href = "/admin/login?redirect=/";
            },
          },
    ];
  };

  const handleTaskbarButtonClick = (win: DesktopWindow) => {
    setIsStartMenuOpen(false);
    if (win.isMinimized) {
      focusWindow(win.id);
    } else if (activeWindowId === win.id) {
      minimizeWindow(win.id);
    } else {
      focusWindow(win.id);
    }
  };

  const handleLogout = async () => {
    setIsStartMenuOpen(false);
    try {
      await usersApi.logout();
    } finally {
      window.location.href = "/admin/login?redirect=/";
    }
  };

  const desktopFontFamily =
    settings.fontMode === "mono"
      ? '"Courier New", monospace'
      : settings.fontMode === "sans"
        ? "Arial, Helvetica, sans-serif"
        : undefined;

  return (
    <div
      className={`win98-desktop${
        settings.showIconShadow ? "" : " is-no-icon-shadow"
      }`}
      style={{
        backgroundColor: settings.wallpaperColor,
        backgroundImage: getPatternBackgroundImage(settings.wallpaperPattern),
        backgroundSize:
          settings.wallpaperPattern === "dots"
            ? "16px 16px"
            : settings.wallpaperPattern === "grid"
              ? "24px 24px"
              : undefined,
        fontFamily: desktopFontFamily,
      }}
    >
      <div
        ref={desktopRef}
        className="win98-desktop-area"
        onMouseDown={handleDesktopMouseDown}
        onContextMenu={handleDesktopContextMenu}
      >
        {/* Desktop icons (freely movable with grid snap) */}
        <div className="win98-icon-grid">
          {DESKTOP_APPS.map((app, index) => {
            const pos = iconPositions[app.id] ?? getDefaultIconPosition(index);
            const isDragging = draggingIconId === app.id;
            return (
              <button
                key={app.id}
                type="button"
                className={`win98-shortcut${
                  selectedShortcut === app.id ? " is-selected" : ""
                }${isDragging ? " is-dragging" : ""}`}
                style={{
                  left: `${pos.x}px`,
                  top: `${pos.y}px`,
                  zIndex: isDragging ? 15 : selectedShortcut === app.id ? 2 : 1,
                }}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  event.stopPropagation();
                  setSelectedShortcut(app.id);
                  setIsStartMenuOpen(false);
                  setContextMenu(null);
                  iconDragRef.current = {
                    appId: app.id,
                    startX: event.clientX,
                    startY: event.clientY,
                    originPos: { ...pos },
                    hasMoved: false,
                  };
                }}
                onContextMenu={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setSelectedShortcut(app.id);
                  setIsStartMenuOpen(false);
                  setContextMenu({
                    kind: "icon",
                    appId: app.id,
                    x: event.clientX,
                    y: event.clientY,
                  });
                }}
                onDoubleClick={() => openApp(app.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") openApp(app.id);
                }}
              >
                <span className="win98-shortcut-icon">
                  {app.renderIcon(32)}
                </span>
                <span className="win98-shortcut-label">{app.label}</span>
              </button>
            );
          })}
        </div>

        {/* Open Windows */}
        {windows
          .filter((win) => !win.isMinimized)
          .map((win) => {
            const isActive = activeWindowId === win.id;

            if (win.kind === "browser" && win.url) {
              return (
                <Win98Window
                  key={win.id}
                  id={win.id}
                  title={win.title}
                  icon={renderWindowIcon(win.kind, 16)}
                  position={win.position}
                  size={win.size}
                  zIndex={win.zIndex}
                  isActive={isActive}
                  isMaximized={win.isMaximized}
                  desktopRef={desktopRef}
                  onFocus={focusWindow}
                  onMove={moveWindow}
                  onResize={resizeWindow}
                  onMinimize={minimizeWindow}
                  onToggleMaximize={toggleMaximizeWindow}
                  onClose={closeWindow}
                  statusFields={["Internet Zone", win.url]}
                >
                  <BrowserWindowContent
                    initialUrl={win.url}
                    title={win.title}
                  />
                </Win98Window>
              );
            }

            const app = getDesktopApp(win.kind);
            if (!app) return null;

            const appContext: DesktopAppContext = {
              userEmail,
              launchParams,
              openBrowser: openBrowserWindow,
              openApp,
              arrangeIcons,
              closeWindow: () => closeWindow(win.id),
            };

            return (
              <Win98Window
                key={win.id}
                id={win.id}
                title={win.title}
                icon={app.renderIcon(16)}
                position={win.position}
                size={win.size}
                zIndex={win.zIndex}
                isActive={isActive}
                isMaximized={win.isMaximized}
                desktopRef={desktopRef}
                onFocus={focusWindow}
                onMove={moveWindow}
                onResize={resizeWindow}
                onMinimize={minimizeWindow}
                onToggleMaximize={toggleMaximizeWindow}
                onClose={closeWindow}
                statusFields={app.getStatusFields?.(appContext)}
              >
                {app.render(appContext)}
              </Win98Window>
            );
          })}
      </div>

      {/* Right-click Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildContextMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Start Menu */}
      {isStartMenuOpen && (
        <div className="win98-start-menu" role="menu" aria-label="Start menu">
          <div className="win98-start-menu-banner">softsurgery OS</div>
          <div className="win98-start-menu-items">
            <div className="win98-start-menu-section">Apps</div>
            {DESKTOP_APPS.filter((a) => a.showInStartMenu !== false).map(
              (app) => (
                <button
                  key={app.id}
                  type="button"
                  className="win98-start-menu-item"
                  onClick={() => openApp(app.id)}
                >
                  {app.renderIcon(16)}
                  <span>{app.label}</span>
                </button>
              ),
            )}

            <div className="win98-start-menu-separator" />
            <button
              type="button"
              className="win98-start-menu-item"
              onClick={() => openApp("help")}
            >
              <HelpIcon size={16} />
              <span>Help</span>
            </button>
            <Link href="/admin" className="win98-start-menu-item">
              <AdminIcon size={16} />
              <span>Payload Admin</span>
            </Link>
            <div className="win98-start-menu-separator" />
            {userEmail ? (
              <button
                type="button"
                className="win98-start-menu-item"
                onClick={handleLogout}
              >
                <KeyIcon size={16} />
                <span>Log Off ({userEmail})</span>
              </button>
            ) : (
              <Link
                href="/admin/login?redirect=/"
                className="win98-start-menu-item"
              >
                <KeyIcon size={16} />
                <span>Sign In...</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Taskbar */}
      <footer className="win98-taskbar">
        <div className="win98-taskbar-left">
          <button
            type="button"
            className={`win98-start-button${
              isStartMenuOpen ? " is-pressed" : ""
            }`}
            onClick={() => setIsStartMenuOpen((prev) => !prev)}
            aria-expanded={isStartMenuOpen}
          >
            <WindowsLogoIcon size={16} />
            <span>Start</span>
          </button>

          <div className="win98-taskbar-divider" aria-hidden="true" />

          <div className="win98-taskbar-windows">
            {windows.map((win) => (
              <button
                key={win.id}
                type="button"
                className={`win98-task-button${
                  activeWindowId === win.id && !win.isMinimized
                    ? " is-active"
                    : ""
                }`}
                onClick={() => handleTaskbarButtonClick(win)}
                title={win.title}
              >
                {renderWindowIcon(win.kind, 16)}
                <span>{win.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="win98-tray"
          aria-label="System clock"
          title={userEmail ? `Signed in as ${userEmail}` : "Guest session"}
        >
          <span>{clock}</span>
        </div>
      </footer>
    </div>
  );
}

export function DesktopShell(props: DesktopShellProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <DesktopInner {...props} />
    </QueryClientProvider>
  );
}
