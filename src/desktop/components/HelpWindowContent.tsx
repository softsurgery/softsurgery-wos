"use client";

import React, { useState } from "react";

type HelpTab = "contents" | "about";

interface HelpWindowContentProps {
  onClose: () => void;
}

export function HelpWindowContent({ onClose }: HelpWindowContentProps) {
  const [activeTab, setActiveTab] = useState<HelpTab>("contents");

  return (
    <>
      <menu role="tablist">
        <li role="tab" aria-selected={activeTab === "contents"}>
          <a
            href="#contents"
            onClick={(event) => {
              event.preventDefault();
              setActiveTab("contents");
            }}
          >
            Contents
          </a>
        </li>
        <li role="tab" aria-selected={activeTab === "about"}>
          <a
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              setActiveTab("about");
            }}
          >
            About
          </a>
        </li>
      </menu>

      <div
        className="window"
        role="tabpanel"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <div
          className="window-body"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            margin: 6,
            minHeight: 0,
          }}
        >
          {activeTab === "contents" ? (
            <div className="win98-help-content">
              <h3>Welcome to softsurgery Web OS</h3>
              <p>
                A classic <strong>Windows 98</strong> style web desktop powered
                by <strong>98.css</strong> and <strong>Payload CMS</strong> for
                hosting multiple applications such as{" "}
                <strong>Web Visualizer</strong>.
              </p>
              <ul>
                <li>
                  <strong>Select a shortcut:</strong> Single-click any desktop
                  icon.
                </li>
                <li>
                  <strong>Open a group or app:</strong> Double-click an icon or
                  press <strong>Enter</strong>.
                </li>
                <li>
                  <strong>Preview websites:</strong> Each group window shows
                  live scaled previews with automatic proxy fallback for sites
                  that block iframes.
                </li>
                <li>
                  <strong>Browse full view:</strong> Click any preview card to
                  open it in an Internet Explorer-style window.
                </li>
                <li>
                  <strong>Manage windows:</strong> Drag title bars, double-click
                  to maximize, or switch via the taskbar.
                </li>
                <li>
                  <strong>Share a group:</strong> Open a group, click{" "}
                  <em>Share...</em>, and make it public for a read-only link.
                </li>
              </ul>
            </div>
          ) : (
            <div className="win98-help-content">
              <h3>About softsurgery Web OS</h3>
              <p>Version 2.0 (Windows 98 Edition)</p>
              <p>
                Built with <strong>Next.js 16</strong>,{" "}
                <strong>Payload CMS</strong>, and <strong>98.css</strong>.
              </p>
              <p>
                Backend management is available anytime through{" "}
                <code>/admin</code> (also linked in the Start menu and Settings
                window).
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="win98-actions-row">
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </>
  );
}
