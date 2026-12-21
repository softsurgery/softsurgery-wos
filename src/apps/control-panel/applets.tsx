"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { DesktopAppContext } from "@/desktop/types";
import {
  DEFAULT_DESKTOP_SETTINGS,
  WIN98_WALLPAPERS,
  getDesktopBackgroundStyle,
  getPatternBackgroundImage,
  playRetroSound,
  useDesktopSettings,
  type DesktopFontMode,
  type DesktopPattern,
  type WallpaperDisplay,
} from "@/desktop/settings";
import { DESKTOP_APPS } from "@/desktop/registry";

const WALLPAPER_SWATCHES = [
  { name: "Windows Teal", color: "#008080" },
  { name: "Classic Blue", color: "#000080" },
  { name: "Storm Slate", color: "#3a6ea5" },
  { name: "Forest Green", color: "#225544" },
  { name: "Royal Plum", color: "#5e2c52" },
  { name: "Desert Brick", color: "#7f4030" },
  { name: "Graphite", color: "#404040" },
  { name: "Midnight", color: "#1c1c28" },
];

export function DisplayApplet() {
  const { settings, updateSettings, resetSettings } = useDesktopSettings();

  return (
    <div className="win98-cp-applet-body">
      <div className="win98-cp-monitor-wrap">
        <div
          className="win98-cp-monitor-screen"
          style={getDesktopBackgroundStyle(settings)}
        >
          <div className="win98-cp-mini-window">
            <div className="win98-cp-mini-title" />
            <div className="win98-cp-mini-content" />
          </div>
        </div>
        <div className="win98-cp-monitor-stand" />
      </div>

      <fieldset className="win98-cp-fieldset">
        <legend>Wallpaper</legend>
        <div className="win98-cp-wallpaper-layout">
          <div
            className="win98-cp-wallpaper-list"
            role="listbox"
            aria-label="Select a wallpaper"
          >
            <button
              type="button"
              role="option"
              aria-selected={settings.wallpaperImage === null}
              className={`win98-cp-wallpaper-option${
                settings.wallpaperImage === null ? " is-selected" : ""
              }`}
              onClick={() => updateSettings({ wallpaperImage: null })}
            >
              (None)
            </button>
            {WIN98_WALLPAPERS.map((wp) => {
              const selected = settings.wallpaperImage === wp.src;
              return (
                <button
                  key={wp.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`win98-cp-wallpaper-option${
                    selected ? " is-selected" : ""
                  }`}
                  onClick={() =>
                    updateSettings({
                      wallpaperImage: wp.src,
                      wallpaperDisplay: wp.defaultDisplay,
                    })
                  }
                >
                  {wp.name}
                </button>
              );
            })}
          </div>

          <div className="win98-cp-wallpaper-controls">
            <label htmlFor="cp-wallpaper-display">Display:</label>
            <select
              id="cp-wallpaper-display"
              value={settings.wallpaperDisplay}
              disabled={!settings.wallpaperImage}
              onChange={(e) =>
                updateSettings({
                  wallpaperDisplay: e.target.value as WallpaperDisplay,
                })
              }
            >
              <option value="tile">Tile</option>
              <option value="center">Center</option>
              <option value="stretch">Stretch</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Desktop Color</legend>
        <div className="win98-cp-swatch-grid">
          {WALLPAPER_SWATCHES.map((swatch) => (
            <button
              key={swatch.color}
              type="button"
              className={`win98-cp-swatch${
                settings.wallpaperColor.toLowerCase() === swatch.color
                  ? " is-selected"
                  : ""
              }`}
              style={{ backgroundColor: swatch.color }}
              title={`${swatch.name} (${swatch.color})`}
              aria-label={swatch.name}
              onClick={() => updateSettings({ wallpaperColor: swatch.color })}
            />
          ))}
        </div>
        <div className="win98-cp-row" style={{ marginTop: 8 }}>
          <label htmlFor="cp-custom-color">Custom color:</label>
          <input
            id="cp-custom-color"
            type="color"
            value={settings.wallpaperColor}
            onChange={(e) =>
              updateSettings({ wallpaperColor: e.target.value })
            }
          />
          <span className="win98-cp-mono">{settings.wallpaperColor}</span>
        </div>
      </fieldset>

      {!settings.wallpaperImage && (
        <fieldset className="win98-cp-fieldset">
          <legend>Pattern Overlay</legend>
          <div className="win98-cp-radio-row">
            {(["none", "dots", "grid", "diagonal"] as DesktopPattern[]).map(
              (pattern) => (
                <label key={pattern} className="win98-cp-check">
                  <input
                    type="radio"
                    name="cp-pattern"
                    checked={settings.wallpaperPattern === pattern}
                    onChange={() =>
                      updateSettings({ wallpaperPattern: pattern })
                    }
                  />
                  <span>
                    {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                  </span>
                </label>
              ),
            )}
          </div>
        </fieldset>
      )}

      <div className="win98-cp-actions">
        <button type="button" onClick={resetSettings}>
          Restore Defaults
        </button>
      </div>
    </div>
  );
}

export function ThemesApplet() {
  const { settings, updateSettings } = useDesktopSettings();

  const presets: {
    id: string;
    name: string;
    description: string;
    patch: Partial<typeof settings>;
  }[] = [
    {
      id: "win98",
      name: "Windows 98 Classic",
      description: "Teal desktop with classic pixelated MS Sans Serif.",
      patch: {
        wallpaperColor: "#008080",
        wallpaperImage: null,
        wallpaperPattern: "none",
        fontMode: "classic",
        showIconShadow: true,
      },
    },
    {
      id: "clouds",
      name: "Windows 98 Clouds",
      description: "The iconic blue sky and clouds wallpaper.",
      patch: {
        wallpaperColor: "#3a6ea5",
        wallpaperImage: "/wallpapers/clouds.png",
        wallpaperDisplay: "stretch",
        wallpaperPattern: "none",
        fontMode: "classic",
        showIconShadow: true,
      },
    },
    {
      id: "setup",
      name: "Windows 98 Setup",
      description: "Classic teal-to-blue Windows 98 Setup backdrop.",
      patch: {
        wallpaperColor: "#008080",
        wallpaperImage: "/wallpapers/setup.png",
        wallpaperDisplay: "stretch",
        wallpaperPattern: "none",
        fontMode: "classic",
        showIconShadow: true,
      },
    },
    {
      id: "win2k",
      name: "Windows 2000 Pro",
      description: "Steel-blue background with clean sans-serif UI text.",
      patch: {
        wallpaperColor: "#3a6ea5",
        wallpaperImage: null,
        wallpaperPattern: "none",
        fontMode: "sans",
        showIconShadow: true,
      },
    },
    {
      id: "blueprint",
      name: "Blueprint Grid",
      description: "Deep navy with drafting grid overlay and monospace UI.",
      patch: {
        wallpaperColor: "#000080",
        wallpaperImage: null,
        wallpaperPattern: "grid",
        fontMode: "mono",
        showIconShadow: false,
      },
    },
    {
      id: "forest",
      name: "Forest Tile",
      description: "Classic tiled Windows Forest background.",
      patch: {
        wallpaperColor: "#225544",
        wallpaperImage: "/wallpapers/forest.png",
        wallpaperDisplay: "tile",
        wallpaperPattern: "none",
        fontMode: "classic",
        showIconShadow: true,
      },
    },
  ];

  return (
    <div className="win98-cp-applet-body">
      <p className="win98-cp-intro">
        Select a preset desktop theme to update wallpaper color, pattern, and
        typography immediately.
      </p>
      <div className="win98-cp-theme-list">
        {presets.map((preset) => {
          const active =
            settings.wallpaperColor.toLowerCase() ===
              preset.patch.wallpaperColor &&
            settings.wallpaperPattern === preset.patch.wallpaperPattern &&
            settings.fontMode === preset.patch.fontMode;
          return (
            <button
              key={preset.id}
              type="button"
              className={`win98-cp-theme-card${active ? " is-active" : ""}`}
              onClick={() => updateSettings(preset.patch)}
            >
              <span
                className="win98-cp-theme-preview"
                style={{
                  backgroundColor: preset.patch.wallpaperColor,
                  backgroundImage: preset.patch.wallpaperImage
                    ? `url("${preset.patch.wallpaperImage}")`
                    : getPatternBackgroundImage(
                        preset.patch.wallpaperPattern ?? "none",
                      ),
                  backgroundSize: preset.patch.wallpaperImage
                    ? preset.patch.wallpaperDisplay === "tile"
                      ? "24px 24px"
                      : "cover"
                    : "12px 12px",
                  backgroundPosition: "center",
                }}
              />
              <span className="win98-cp-theme-meta">
                <strong>{preset.name}</strong>
                <span>{preset.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateTimeApplet() {
  const { settings, updateSettings } = useDesktopSettings();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
  const formattedTime = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: !settings.clock24h,
  });
  const formattedDate = now.toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>Current Date &amp; Time</legend>
        <div className="win98-cp-clock-display">{formattedTime}</div>
        <div className="win98-cp-clock-date">{formattedDate}</div>
        <div className="win98-cp-clock-tz">Time zone: {tz}</div>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Taskbar Clock Format</legend>
        <label className="win98-cp-check">
          <input
            type="checkbox"
            checked={settings.clock24h}
            onChange={(e) => updateSettings({ clock24h: e.target.checked })}
          />
          <span>Use 24-hour clock format (e.g., 14:30 instead of 02:30 PM)</span>
        </label>
      </fieldset>
    </div>
  );
}

export function FontsApplet() {
  const { settings, updateSettings } = useDesktopSettings();

  const options: { id: DesktopFontMode; label: string; sample: string }[] = [
    {
      id: "classic",
      label: "MS Sans Serif (Classic Windows 98)",
      sample: "The quick brown fox jumps over the lazy dog 0123456789",
    },
    {
      id: "sans",
      label: "Modern Sans (Arial / System UI)",
      sample: "The quick brown fox jumps over the lazy dog 0123456789",
    },
    {
      id: "mono",
      label: "Fixed-width Monospace (Courier New)",
      sample: "The quick brown fox jumps over the lazy dog 0123456789",
    },
  ];

  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>Desktop UI Typography</legend>
        <div className="win98-cp-stack">
          {options.map((opt) => (
            <label key={opt.id} className="win98-cp-font-option">
              <div className="win98-cp-check">
                <input
                  type="radio"
                  name="cp-font"
                  checked={settings.fontMode === opt.id}
                  onChange={() => updateSettings({ fontMode: opt.id })}
                />
                <strong>{opt.label}</strong>
              </div>
              <div
                className="win98-cp-font-sample"
                style={{
                  fontFamily:
                    opt.id === "mono"
                      ? '"Courier New", monospace'
                      : opt.id === "sans"
                        ? "Arial, Helvetica, sans-serif"
                        : '"Pixelated MS Sans Serif", Arial, sans-serif',
                }}
              >
                {opt.sample}
              </div>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function SoundsApplet() {
  const { settings, updateSettings } = useDesktopSettings();

  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>System Audio</legend>
        <label className="win98-cp-check">
          <input
            type="checkbox"
            checked={settings.soundsEnabled}
            onChange={(e) => updateSettings({ soundsEnabled: e.target.checked })}
          />
          <span>Enable retro UI sound effects</span>
        </label>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Test Event Sounds</legend>
        <div className="win98-cp-row" style={{ flexWrap: "wrap", gap: 6 }}>
          <button
            type="button"
            disabled={!settings.soundsEnabled}
            onClick={() => playRetroSound("chime")}
          >
            Play Chime
          </button>
          <button
            type="button"
            disabled={!settings.soundsEnabled}
            onClick={() => playRetroSound("chord")}
          >
            Play Chord
          </button>
          <button
            type="button"
            disabled={!settings.soundsEnabled}
            onClick={() => playRetroSound("beep")}
          >
            Play Beep
          </button>
        </div>
      </fieldset>
    </div>
  );
}

export function FolderOptionsApplet({
  arrangeIcons,
}: Pick<DesktopAppContext, "arrangeIcons">) {
  const { settings, updateSettings } = useDesktopSettings();
  const [arranged, setArranged] = useState(false);

  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>Desktop Shortcut Display</legend>
        <label className="win98-cp-check">
          <input
            type="checkbox"
            checked={settings.showIconShadow}
            onChange={(e) =>
              updateSettings({ showIconShadow: e.target.checked })
            }
          />
          <span>Use drop shadows for icon labels on the desktop</span>
        </label>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Icon Layout</legend>
        <p style={{ margin: "0 0 8px 0" }}>
          Snap every desktop shortcut back to the default vertical grid on the
          left side of the desktop.
        </p>
        <button
          type="button"
          onClick={() => {
            arrangeIcons();
            setArranged(true);
            window.setTimeout(() => setArranged(false), 2000);
          }}
        >
          {arranged ? "Icons Arranged" : "Arrange Icons Now"}
        </button>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Installed Applications ({DESKTOP_APPS.length})</legend>
        <ul className="win98-cp-list">
          {DESKTOP_APPS.map((app) => (
            <li key={app.id}>
              <strong>{app.label}</strong>{" "}
              <span className="win98-cp-muted">({app.id})</span>
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  );
}

export function PasswordsApplet({
  userEmail,
}: Pick<DesktopAppContext, "userEmail">) {
  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>Current Session</legend>
        <div className="win98-cp-kv">
          <span>Status:</span>
          <strong>{userEmail ? "Signed In" : "Guest Session"}</strong>
          <span>Account:</span>
          <span>{userEmail || "Not authenticated"}</span>
        </div>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Account Management</legend>
        <div className="win98-cp-row" style={{ flexWrap: "wrap", gap: 8 }}>
          {!userEmail && (
            <Link href="/admin/login?redirect=/" className="win98-cp-link-btn">
              Sign In...
            </Link>
          )}
          <Link href="/admin" className="win98-cp-link-btn">
            Open Payload Admin
          </Link>
        </div>
      </fieldset>
    </div>
  );
}

export function InternetApplet({
  openApp,
  openBrowser,
}: Pick<DesktopAppContext, "openApp" | "openBrowser">) {
  const [url, setUrl] = useState("https://example.com");

  const handleOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    openBrowser({
      name: normalized,
      url: normalized,
    });
  };

  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>Quick Launch URL</legend>
        <form onSubmit={handleOpen} className="win98-cp-row" style={{ gap: 6 }}>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            style={{ flex: 1, minWidth: 0, background: "#fff" }}
          />
          <button type="submit">Open</button>
        </form>
      </fieldset>

      <fieldset className="win98-cp-fieldset">
        <legend>Web Tools</legend>
        <p style={{ margin: "0 0 8px 0" }}>
          Organize, preview, and share website bookmark collections with Web
          Visualizer.
        </p>
        <button type="button" onClick={() => openApp("web-visualizer")}>
          Launch Web Visualizer
        </button>
      </fieldset>
    </div>
  );
}

export function RegionalApplet() {
  const locale =
    typeof navigator !== "undefined" ? navigator.language : "en-US";
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const sampleDate = new Date();

  return (
    <div className="win98-cp-applet-body">
      <fieldset className="win98-cp-fieldset">
        <legend>Regional Formats</legend>
        <div className="win98-cp-kv">
          <span>Locale:</span>
          <strong>{locale}</strong>
          <span>Time zone:</span>
          <span>{tz}</span>
          <span>Short date:</span>
          <span>{sampleDate.toLocaleDateString(locale)}</span>
          <span>Long date:</span>
          <span>
            {sampleDate.toLocaleDateString(locale, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
          <span>Number sample:</span>
          <span>{(1234567.89).toLocaleString(locale)}</span>
        </div>
      </fieldset>
    </div>
  );
}

export function SystemApplet({
  userEmail,
}: Pick<DesktopAppContext, "userEmail">) {
  const [info, setInfo] = useState({
    viewport: "",
    screenRes: "",
    colorDepth: "",
    platform: "",
    userAgent: "",
    storageKeys: 0,
  });

  useEffect(() => {
    setInfo({
      viewport: `${window.innerWidth} × ${window.innerHeight}`,
      screenRes: `${window.screen.width} × ${window.screen.height}`,
      colorDepth: `${window.screen.colorDepth}-bit`,
      platform: navigator.platform || "Web Browser",
      userAgent: navigator.userAgent,
      storageKeys: window.localStorage.length,
    });
  }, []);

  return (
    <div className="win98-cp-applet-body">
      <div className="win98-cp-system-header">
        <img
          src="/icons/computer-32.png"
          alt=""
          width={32}
          height={32}
          style={{ imageRendering: "pixelated", flexShrink: 0 }}
        />
        <div>
          <strong>softsurgery Web OS</strong>
          <div>Second Edition — Browser Desktop Environment</div>
        </div>
      </div>

      <fieldset className="win98-cp-fieldset">
        <legend>System Information</legend>
        <div className="win98-cp-kv">
          <span>Registered to:</span>
          <strong>{userEmail || "Guest"}</strong>
          <span>Platform:</span>
          <span>{info.platform}</span>
          <span>Viewport:</span>
          <span>{info.viewport}</span>
          <span>Display:</span>
          <span>
            {info.screenRes} ({info.colorDepth})
          </span>
          <span>Installed apps:</span>
          <span>{DESKTOP_APPS.length}</span>
          <span>LocalStorage keys:</span>
          <span>{info.storageKeys}</span>
        </div>
      </fieldset>

      <div className="win98-cp-actions">
        <button
          type="button"
          onClick={() => {
            window.localStorage.removeItem("softsurgery-web-os:icon-positions");
            window.localStorage.setItem(
              "softsurgery-web-os:settings",
              JSON.stringify(DEFAULT_DESKTOP_SETTINGS),
            );
            window.location.reload();
          }}
        >
          Reset Workspace Data
        </button>
      </div>
    </div>
  );
}
