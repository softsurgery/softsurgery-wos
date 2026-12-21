"use client";

import React from "react";
import { WebVisualizerApp } from "@/apps/web-visualizer/WebVisualizerApp";
import { HelpWindowContent } from "./components/HelpWindowContent";
import { ComputerIcon, HelpIcon } from "./components/icons";
import type { DesktopAppDefinition } from "./types";

/**
 * Central registry of applications installed in SoftSurgery Web OS.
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
    id: "help",
    label: "Help",
    renderIcon: (size) => <HelpIcon size={size} />,
    defaultSize: { width: 450, height: 340 },
    showInStartMenu: false,
    getStatusFields: () => ["Ready", "SoftSurgery Web OS"],
    render: ({ closeWindow }) => <HelpWindowContent onClose={closeWindow} />,
  },
];

export function getDesktopApp(appId: string): DesktopAppDefinition | undefined {
  return DESKTOP_APPS.find((app) => app.id === appId);
}
