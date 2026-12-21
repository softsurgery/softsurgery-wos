"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UrlEntry } from "@/types";
import { users as usersApi } from "@/api/users";
import {
  Win98Window,
  type WindowPosition,
  type WindowSize,
} from "./Win98Window";
import { WebVisualizerApp } from "./apps/WebVisualizerApp";
import { BrowserWindowContent } from "./BrowserWindowContent";
import { HelpWindowContent } from "./HelpWindowContent";
import {
  AdminIcon,
  ComputerIcon,
  GlobeIcon,
  HelpIcon,
  KeyIcon,
  WindowsLogoIcon,
} from "./icons";

export type AppId = "web-visualizer" | "help";

interface DesktopAppDefinition {
  id: AppId;
  label: string;
  renderIcon: (size: number) => React.ReactNode;
  defaultSize: WindowSize;
}

/**
 * Registry of apps shown on the desktop and in the Start menu.
 * To add a new idea/app later, register it here and render its window body below.
 */
const DESKTOP_APPS: DesktopAppDefinition[] = [
  {
    id: "web-visualizer",
    label: "Web Visualizer",
    renderIcon: (size) => <ComputerIcon size={size} />,
    defaultSize: { width: 960, height: 600 },
  },
  {
    id: "help",
    label: "Help",
    renderIcon: (size) => <HelpIcon size={size} />,
    defaultSize: { width: 450, height: 340 },
  },
];

type WindowKind = AppId | "browser";

interface DesktopWindow {
  id: string;
  kind: WindowKind;
  title: string;
  position: WindowPosition;
  size: WindowSize;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  url?: string;
}

export interface Windows98DesktopProps {
  userEmail?: string | null;
  isSharedMode?: boolean;
  shareUuid?: string;
}

function renderWindowIcon(kind: WindowKind, size = 16) {
  if (kind === "browser") return <GlobeIcon size={size} />;
  const app = DESKTOP_APPS.find((a) => a.id === kind);
  return app ? app.renderIcon(size) : <ComputerIcon size={size} />;
}

function DesktopInner({
  userEmail,
  isSharedMode = false,
  shareUuid,
}: Windows98DesktopProps) {
  const desktopRef = useRef<HTMLDivElement>(null);
  const zCounterRef = useRef(20);
  const autoOpenedRef = useRef(false);

  const [selectedShortcut, setSelectedShortcut] = useState<string | null>(null);
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const formatClock = () =>
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

    setClock(formatClock());
    const interval = window.setInterval(() => {
      setClock(formatClock());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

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

  const openApp = useCallback(
    (appId: AppId, maximize = false) => {
      const app = DESKTOP_APPS.find((a) => a.id === appId);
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

  // Auto-open Web Visualizer maximized when entering via a /share/[uuid] link
  useEffect(() => {
    if (!isSharedMode || autoOpenedRef.current) return;
    autoOpenedRef.current = true;
    openApp("web-visualizer", true);
  }, [isSharedMode, openApp]);

  const handleDesktopMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget ||
      (event.target as HTMLElement).classList.contains("win98-icon-grid")
    ) {
      setSelectedShortcut(null);
      setIsStartMenuOpen(false);
    }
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

  return (
    <div className="win98-desktop">
      <div
        ref={desktopRef}
        className="win98-desktop-area"
        onMouseDown={handleDesktopMouseDown}
      >
        {/* Clean desktop icon grid driven by the app registry */}
        <div className="win98-icon-grid">
          {DESKTOP_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`win98-shortcut${
                selectedShortcut === app.id ? " is-selected" : ""
              }`}
              onClick={() => {
                setSelectedShortcut(app.id);
                setIsStartMenuOpen(false);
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
          ))}
        </div>

        {/* Open Windows */}
        {windows
          .filter((win) => !win.isMinimized)
          .map((win) => {
            const isActive = activeWindowId === win.id;

            if (win.kind === "web-visualizer") {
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
                  onMinimize={minimizeWindow}
                  onToggleMaximize={toggleMaximizeWindow}
                  onClose={closeWindow}
                  statusFields={[
                    isSharedMode ? "Read-only Share Mode" : "Ready",
                    userEmail ? userEmail : "Guest",
                  ]}
                >
                  <WebVisualizerApp
                    userEmail={userEmail}
                    isSharedMode={isSharedMode}
                    shareUuid={shareUuid}
                    onOpenUrl={openBrowserWindow}
                    onCloseApp={() => closeWindow(win.id)}
                  />
                </Win98Window>
              );
            }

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
                onMinimize={minimizeWindow}
                onToggleMaximize={toggleMaximizeWindow}
                onClose={closeWindow}
                statusFields={["Ready", "Desktop OS 98"]}
              >
                <HelpWindowContent onClose={() => closeWindow(win.id)} />
              </Win98Window>
            );
          })}
      </div>

      {/* Start Menu */}
      {isStartMenuOpen && (
        <div className="win98-start-menu" role="menu" aria-label="Start menu">
          <div className="win98-start-menu-banner">Windows 98</div>
          <div className="win98-start-menu-items">
            <div className="win98-start-menu-section">Apps</div>
            {DESKTOP_APPS.filter((a) => a.id !== "help").map((app) => (
              <button
                key={app.id}
                type="button"
                className="win98-start-menu-item"
                onClick={() => openApp(app.id)}
              >
                {app.renderIcon(16)}
                <span>{app.label}</span>
              </button>
            ))}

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

export function Windows98Desktop(props: Windows98DesktopProps) {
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
