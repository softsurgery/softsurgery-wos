import type React from "react";
import type { UrlEntry } from "@/types";
import type { WindowPosition, WindowSize } from "./components/Win98Window";

export type LaunchParams = Record<string, string | boolean | undefined>;

export interface DesktopAppContext {
  userEmail?: string | null;
  launchParams: LaunchParams;
  openBrowser: (entry: UrlEntry) => void;
  openApp: (appId: string, maximize?: boolean) => void;
  arrangeIcons: () => void;
  closeWindow: () => void;
}

export interface DesktopAppDefinition {
  /** Unique identifier used for window IDs, shortcuts, and initialAppId launches. */
  id: string;
  /** Display name shown on the desktop shortcut, window title bar, and Start menu. */
  label: string;
  /** Icon renderer used at 32px (desktop), 16px (title bar, taskbar, Start menu). */
  renderIcon: (size: number) => React.ReactNode;
  /** Initial window size (automatically clamped to viewport bounds). */
  defaultSize: WindowSize;
  /** Whether to list this app in the Start menu Apps section (defaults to true). */
  showInStartMenu?: boolean;
  /** Optional status bar fields shown at the bottom of the app window. */
  getStatusFields?: (context: DesktopAppContext) => string[];
  /** Renders the app content inside the desktop window frame. */
  render: (context: DesktopAppContext) => React.ReactNode;
}

export interface DesktopWindow {
  id: string;
  kind: string;
  title: string;
  position: WindowPosition;
  size: WindowSize;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  url?: string;
}

export interface DesktopShellProps {
  userEmail?: string | null;
  /** Optional app ID to auto-open when the desktop mounts. */
  initialAppId?: string;
  /** Whether the auto-opened app should start maximized. */
  initialAppMaximize?: boolean;
  /** Arbitrary parameters forwarded to launched applications. */
  launchParams?: LaunchParams;
}
