"use client";

import React, { useMemo, useState } from "react";
import type { DesktopAppContext } from "@/desktop/types";
import {
  DateTimeApplet,
  DisplayApplet,
  FolderOptionsApplet,
  FontsApplet,
  InternetApplet,
  PasswordsApplet,
  RegionalApplet,
  SoundsApplet,
  SystemApplet,
  ThemesApplet,
} from "./applets";

type AppletId =
  | "themes"
  | "display"
  | "datetime"
  | "fonts"
  | "internet"
  | "passwords"
  | "regional"
  | "sounds"
  | "folder-options"
  | "system";

interface ControlPanelItem {
  id: AppletId;
  label: string;
  description: string;
  icon: string;
}

const CONTROL_PANEL_ITEMS: ControlPanelItem[] = [
  {
    id: "themes",
    label: "Desktop Themes",
    description: "Apply a coordinated Windows 98 theme preset.",
    icon: "/icons/cp-themes-32.png",
  },
  {
    id: "display",
    label: "Display",
    description: "Customize your desktop background color and pattern overlay.",
    icon: "/icons/cp-display-32.png",
  },
  {
    id: "datetime",
    label: "Date/Time",
    description: "View your time zone and switch between 12-hour and 24-hour clock.",
    icon: "/icons/cp-datetime-32.png",
  },
  {
    id: "fonts",
    label: "Fonts",
    description: "Choose the typography style used across the desktop shell.",
    icon: "/icons/cp-fonts-32.png",
  },
  {
    id: "folder-options",
    label: "Folder Options",
    description: "Configure shortcut label shadows and reset desktop icon layout.",
    icon: "/icons/cp-folder-opts-32.png",
  },
  {
    id: "internet",
    label: "Internet",
    description: "Open a URL in the built-in browser or launch Web Visualizer.",
    icon: "/icons/cp-internet-32.png",
  },
  {
    id: "passwords",
    label: "Passwords",
    description: "Inspect your session status and manage admin sign-in.",
    icon: "/icons/cp-passwords-32.png",
  },
  {
    id: "regional",
    label: "Regional Settings",
    description: "Inspect locale, date/time formats, and number formatting.",
    icon: "/icons/globe-32.png",
  },
  {
    id: "sounds",
    label: "Sounds",
    description: "Toggle retro UI sound effects and test system chimes.",
    icon: "/icons/cp-sounds-32.png",
  },
  {
    id: "system",
    label: "System",
    description: "View OS details, viewport resolution, and workspace storage.",
    icon: "/icons/computer-32.png",
  },
];

export function ControlPanelApp(props: DesktopAppContext) {
  const { userEmail, openApp, openBrowser, arrangeIcons } = props;
  const [selectedId, setSelectedId] = useState<AppletId | null>(null);
  const [activeAppletId, setActiveAppletId] = useState<AppletId | null>(null);

  const selectedItem = useMemo(
    () => CONTROL_PANEL_ITEMS.find((i) => i.id === selectedId) ?? null,
    [selectedId],
  );

  const activeApplet = useMemo(
    () => CONTROL_PANEL_ITEMS.find((i) => i.id === activeAppletId) ?? null,
    [activeAppletId],
  );

  const renderAppletContent = (id: AppletId) => {
    switch (id) {
      case "themes":
        return <ThemesApplet />;
      case "display":
        return <DisplayApplet />;
      case "datetime":
        return <DateTimeApplet />;
      case "fonts":
        return <FontsApplet />;
      case "folder-options":
        return <FolderOptionsApplet arrangeIcons={arrangeIcons} />;
      case "internet":
        return (
          <InternetApplet openApp={openApp} openBrowser={openBrowser} />
        );
      case "passwords":
        return <PasswordsApplet userEmail={userEmail} />;
      case "regional":
        return <RegionalApplet />;
      case "sounds":
        return <SoundsApplet />;
      case "system":
        return <SystemApplet userEmail={userEmail} />;
    }
  };

  return (
    <div className="win98-cp-shell">
      {/* Classic Explorer Menu Bar */}
      <div className="win98-cp-menubar" role="menubar">
        {["File", "Edit", "View", "Go", "Favorites", "Help"].map((item) => (
          <button
            key={item}
            type="button"
            className="win98-cp-menu-item"
            onClick={() => {
              if (item === "Help") openApp("help");
              if (item === "Go") setActiveAppletId(null);
            }}
          >
            <span style={{ textDecoration: "underline" }}>{item[0]}</span>
            {item.slice(1)}
          </button>
        ))}
      </div>

      {/* Classic Explorer Address Bar */}
      <div className="win98-cp-addressbar">
        <span className="win98-address-label">Address</span>
        <div className="win98-cp-address-box">
          <img
            src={activeApplet ? activeApplet.icon : "/icons/admin-16.png"}
            alt=""
            width={16}
            height={16}
            draggable={false}
            style={{ imageRendering: "pixelated", flexShrink: 0 }}
          />
          <span>
            {activeApplet
              ? `Control Panel\\${activeApplet.label}`
              : "Control Panel"}
          </span>
        </div>
        {activeApplet && (
          <button
            type="button"
            className="win98-toolbar-btn"
            onClick={() => setActiveAppletId(null)}
          >
            ← Back
          </button>
        )}
      </div>

      {/* Main Web View Viewport */}
      <div className="win98-cp-viewport">
        {/* Left Blue-Cloud Sidebar */}
        <aside className="win98-cp-sidebar">
          <div className="win98-cp-sidebar-top">
            <img
              src={activeApplet ? activeApplet.icon : "/icons/admin-32.png"}
              alt=""
              width={32}
              height={32}
              draggable={false}
              style={{ imageRendering: "pixelated" }}
            />
            <h2 className="win98-cp-sidebar-title">
              {activeApplet ? activeApplet.label : "Control Panel"}
            </h2>
            <div className="win98-cp-divider" />
          </div>

          <div className="win98-cp-sidebar-desc">
            {activeApplet ? (
              <p>{activeApplet.description}</p>
            ) : selectedItem ? (
              <>
                <p>
                  <strong>{selectedItem.label}</strong>
                </p>
                <p>{selectedItem.description}</p>
                <p>
                  <button
                    type="button"
                    className="win98-cp-inline-link"
                    onClick={() => setActiveAppletId(selectedItem.id)}
                  >
                    Open {selectedItem.label}
                  </button>
                </p>
              </>
            ) : (
              <>
                <p>
                  Use the settings in Control Panel to personalize your
                  computer.
                </p>
                <p>Select an item to view its description.</p>
              </>
            )}
          </div>

          <div className="win98-cp-sidebar-links">
            <button
              type="button"
              className="win98-cp-inline-link"
              onClick={() => openApp("web-visualizer")}
            >
              Web Visualizer
            </button>
            <button
              type="button"
              className="win98-cp-inline-link"
              onClick={() => openApp("help")}
            >
              Technical Support
            </button>
          </div>
        </aside>

        {/* Right Pane: Icon Grid or Active Applet */}
        <main
          className="win98-cp-main"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedId(null);
            }
          }}
        >
          {activeApplet ? (
            <div className="win98-cp-applet-pane">
              <div className="win98-cp-applet-header">
                <img
                  src={activeApplet.icon}
                  alt=""
                  width={24}
                  height={24}
                  draggable={false}
                  style={{ imageRendering: "pixelated" }}
                />
                <h3>{activeApplet.label} Properties</h3>
              </div>
              {renderAppletContent(activeApplet.id)}
            </div>
          ) : (
            <div className="win98-cp-grid" role="listbox" aria-label="Control Panel items">
              {CONTROL_PANEL_ITEMS.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`win98-cp-item${isSelected ? " is-selected" : ""}`}
                    onClick={() => setSelectedId(item.id)}
                    onDoubleClick={() => setActiveAppletId(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setActiveAppletId(item.id);
                      }
                    }}
                  >
                    <img
                      src={item.icon}
                      alt=""
                      width={32}
                      height={32}
                      draggable={false}
                      style={{ imageRendering: "pixelated" }}
                    />
                    <span className="win98-cp-item-label">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
