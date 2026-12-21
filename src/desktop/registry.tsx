"use client";

import React from "react";
import { WebVisualizerApp } from "@/apps/web-visualizer/WebVisualizerApp";
import { ControlPanelApp } from "@/apps/control-panel/ControlPanelApp";
import { HelpWindowContent } from "./components/HelpWindowContent";
import { AdminIcon, ComputerIcon, HelpIcon } from "./components/icons";
import type { DesktopAppDefinition } from "./types";

/**
 * Central registry of applications installed in softsurgery Web OS.
 * To add a new application:
 *  1. Create its self-contained implementation under `src/apps/<app-id>/`.
 *  2. Register its metadata and `render` function below.
 */
export const DESKTOP_APPS: DesktopAppDefinition[] = [
  {
    id: "web-visualizer",
    label: "Web Visualizer",
    renderIcon: (size) => <ComputerIcon size={size} />,
    defaultSize: { width: 960, height: 600 },
    getStatusFields: ({ userEmail, launchParams }) => [
      launchParams.isSharedMode ? "Read-only Share Mode" : "Ready",
      userEmail ? userEmail : "Guest",
    ],
    render: ({ userEmail, launchParams, openBrowser, closeWindow }) => (
      <WebVisualizerApp
        userEmail={userEmail}
        isSharedMode={Boolean(launchParams.isSharedMode)}
        shareUuid={
          typeof launchParams.shareUuid === "string"
            ? launchParams.shareUuid
            : undefined
        }
        onOpenUrl={openBrowser}
        onCloseApp={closeWindow}
      />
    ),
  },
  {
    id: "control-panel",
    label: "Control Panel",
    renderIcon: (size) => <AdminIcon size={size} />,
    defaultSize: { width: 760, height: 500 },
    getStatusFields: () => ["10 object(s)", "My Computer"],
    render: (context) => <ControlPanelApp {...context} />,
  },
  {
    id: "help",
    label: "Help",
    renderIcon: (size) => <HelpIcon size={size} />,
    defaultSize: { width: 720, height: 480 },
    showInStartMenu: false,
    getStatusFields: () => ["Ready", "softsurgery Web OS"],
    render: ({ closeWindow }) => <HelpWindowContent onClose={closeWindow} />,
  },
];

export function getDesktopApp(appId: string): DesktopAppDefinition | undefined {
  return DESKTOP_APPS.find((app) => app.id === appId);
}
