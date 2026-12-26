"use client";

import type React from "react";
import { useEffect, useState } from "react";

export type DesktopPattern = "none" | "dots" | "grid" | "diagonal";
export type DesktopFontMode = "classic" | "sans" | "mono";
export type WallpaperDisplay = "tile" | "center" | "stretch";

export interface Win98Wallpaper {
  id: string;
  name: string;
  src: string;
  defaultDisplay: WallpaperDisplay;
}

export const WIN98_WALLPAPERS: Win98Wallpaper[] = [
  { id: "clouds", name: "Clouds", src: "/wallpapers/clouds.png", defaultDisplay: "stretch" },
  { id: "setup", name: "Windows 98 Setup", src: "/wallpapers/setup.png", defaultDisplay: "stretch" },
  { id: "install", name: "Install", src: "/wallpapers/install.png", defaultDisplay: "stretch" },
  { id: "win95", name: "Windows 95", src: "/wallpapers/win95.png", defaultDisplay: "stretch" },
  { id: "forest", name: "Forest", src: "/wallpapers/forest.png", defaultDisplay: "tile" },
  { id: "gold-weave", name: "Gold Weave", src: "/wallpapers/gold-weave.png", defaultDisplay: "tile" },
  { id: "metal-links", name: "Metal Links", src: "/wallpapers/metal-links.png", defaultDisplay: "tile" },
  { id: "sandstone", name: "Sandstone", src: "/wallpapers/sandstone.png", defaultDisplay: "tile" },
  { id: "1stboot", name: "1st Boot", src: "/wallpapers/1stboot.png", defaultDisplay: "tile" },
  { id: "black-thatch", name: "Black Thatch", src: "/wallpapers/black-thatch.png", defaultDisplay: "tile" },
  { id: "blue-rivets", name: "Blue Rivets", src: "/wallpapers/blue-rivets.png", defaultDisplay: "tile" },
  { id: "bubbles", name: "Bubbles", src: "/wallpapers/bubbles.png", defaultDisplay: "tile" },
  { id: "carved-stone", name: "Carved Stone", src: "/wallpapers/carved-stone.png", defaultDisplay: "tile" },
  { id: "circles", name: "Circles", src: "/wallpapers/circles.png", defaultDisplay: "tile" },
  { id: "houndstooth", name: "Houndstooth", src: "/wallpapers/houndstooth.png", defaultDisplay: "tile" },
  { id: "pinstripe", name: "Pinstripe", src: "/wallpapers/pinstripe.png", defaultDisplay: "tile" },
  { id: "red-blocks", name: "Red Blocks", src: "/wallpapers/red-blocks.png", defaultDisplay: "tile" },
  { id: "stitches", name: "Stitches", src: "/wallpapers/stitches.png", defaultDisplay: "tile" },
  { id: "straw-mat", name: "Straw Mat", src: "/wallpapers/straw-mat.png", defaultDisplay: "tile" },
  { id: "tiles", name: "Tiles", src: "/wallpapers/tiles.png", defaultDisplay: "tile" },
  { id: "triangles", name: "Triangles", src: "/wallpapers/triangles.png", defaultDisplay: "tile" },
  { id: "waves", name: "Waves", src: "/wallpapers/waves.png", defaultDisplay: "tile" },
];

export interface DesktopSettings {
  wallpaperColor: string;
  wallpaperImage: string | null;
  wallpaperDisplay: WallpaperDisplay;
  wallpaperPattern: DesktopPattern;
  clock24h: boolean;
  showIconShadow: boolean;
  soundsEnabled: boolean;
  fontMode: DesktopFontMode;
}

export const DEFAULT_DESKTOP_SETTINGS: DesktopSettings = {
  wallpaperColor: "#008080",
  wallpaperImage: null,
  wallpaperDisplay: "tile",
  wallpaperPattern: "none",
  clock24h: false,
  showIconShadow: true,
  soundsEnabled: true,
  fontMode: "classic",
};

export const DESKTOP_SETTINGS_STORAGE_KEY = "softsurgery-web-os:settings";
const SETTINGS_EVENT_NAME = "softsurgery-web-os:settings-changed";

export function loadDesktopSettings(): DesktopSettings {
  if (typeof window === "undefined") return DEFAULT_DESKTOP_SETTINGS;
  try {
    const raw = window.localStorage.getItem(DESKTOP_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_DESKTOP_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<DesktopSettings>;
    const validWallpaper =
      typeof parsed.wallpaperImage === "string" &&
      WIN98_WALLPAPERS.some((w) => w.src === parsed.wallpaperImage)
        ? parsed.wallpaperImage
        : null;
    return {
      wallpaperColor:
        typeof parsed.wallpaperColor === "string" &&
        /^#[0-9a-fA-F]{6}$/.test(parsed.wallpaperColor)
          ? parsed.wallpaperColor
          : DEFAULT_DESKTOP_SETTINGS.wallpaperColor,
      wallpaperImage: validWallpaper,
      wallpaperDisplay:
        parsed.wallpaperDisplay === "tile" ||
        parsed.wallpaperDisplay === "center" ||
        parsed.wallpaperDisplay === "stretch"
          ? parsed.wallpaperDisplay
          : DEFAULT_DESKTOP_SETTINGS.wallpaperDisplay,
      wallpaperPattern:
        parsed.wallpaperPattern === "none" ||
        parsed.wallpaperPattern === "dots" ||
        parsed.wallpaperPattern === "grid" ||
        parsed.wallpaperPattern === "diagonal"
          ? parsed.wallpaperPattern
          : DEFAULT_DESKTOP_SETTINGS.wallpaperPattern,
      clock24h:
        typeof parsed.clock24h === "boolean"
          ? parsed.clock24h
          : DEFAULT_DESKTOP_SETTINGS.clock24h,
      showIconShadow:
        typeof parsed.showIconShadow === "boolean"
          ? parsed.showIconShadow
          : DEFAULT_DESKTOP_SETTINGS.showIconShadow,
      soundsEnabled:
        typeof parsed.soundsEnabled === "boolean"
          ? parsed.soundsEnabled
          : DEFAULT_DESKTOP_SETTINGS.soundsEnabled,
      fontMode:
        parsed.fontMode === "classic" ||
        parsed.fontMode === "sans" ||
        parsed.fontMode === "mono"
          ? parsed.fontMode
          : DEFAULT_DESKTOP_SETTINGS.fontMode,
    };
  } catch {
    return DEFAULT_DESKTOP_SETTINGS;
  }
}

export function saveDesktopSettings(next: DesktopSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      DESKTOP_SETTINGS_STORAGE_KEY,
      JSON.stringify(next),
    );
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(
    new CustomEvent<DesktopSettings>(SETTINGS_EVENT_NAME, { detail: next }),
  );
}

export function updateDesktopSettings(
  patch: Partial<DesktopSettings>,
): DesktopSettings {
  const next = { ...loadDesktopSettings(), ...patch };
  saveDesktopSettings(next);
  return next;
}

export function resetDesktopSettings(): DesktopSettings {
  saveDesktopSettings(DEFAULT_DESKTOP_SETTINGS);
  return DEFAULT_DESKTOP_SETTINGS;
}

export function useDesktopSettings() {
  const [settings, setSettings] = useState<DesktopSettings>(
    DEFAULT_DESKTOP_SETTINGS,
  );

  useEffect(() => {
    setSettings(loadDesktopSettings());

    const onCustom = (event: Event) => {
      const custom = event as CustomEvent<DesktopSettings>;
      if (custom.detail) {
        setSettings(custom.detail);
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === DESKTOP_SETTINGS_STORAGE_KEY) {
        setSettings(loadDesktopSettings());
      }
    };

    window.addEventListener(SETTINGS_EVENT_NAME, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SETTINGS_EVENT_NAME, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return {
    settings,
    updateSettings: (patch: Partial<DesktopSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        saveDesktopSettings(next);
        return next;
      });
    },
    resetSettings: () => {
      saveDesktopSettings(DEFAULT_DESKTOP_SETTINGS);
      setSettings(DEFAULT_DESKTOP_SETTINGS);
    },
  };
}

export function getPatternBackgroundImage(pattern: DesktopPattern): string {
  switch (pattern) {
    case "dots":
      return "radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)";
    case "grid":
      return "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)";
    case "diagonal":
      return "repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 10px)";
    default:
      return "none";
  }
}

export function getDesktopBackgroundStyle(
  settings: Pick<
    DesktopSettings,
    | "wallpaperColor"
    | "wallpaperImage"
    | "wallpaperDisplay"
    | "wallpaperPattern"
  >,
): React.CSSProperties {
  if (settings.wallpaperImage) {
    const base: React.CSSProperties = {
      backgroundColor: settings.wallpaperColor,
      backgroundImage: `url("${settings.wallpaperImage}")`,
      backgroundPosition: "center center",
      imageRendering: "pixelated",
    };

    if (settings.wallpaperDisplay === "stretch") {
      return {
        ...base,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      };
    }

    if (settings.wallpaperDisplay === "center") {
      return {
        ...base,
        backgroundRepeat: "no-repeat",
        backgroundSize: "auto",
      };
    }

    return {
      ...base,
      backgroundRepeat: "repeat",
      backgroundSize: "auto",
    };
  }

  return {
    backgroundColor: settings.wallpaperColor,
    backgroundImage: getPatternBackgroundImage(settings.wallpaperPattern),
    backgroundSize:
      settings.wallpaperPattern === "dots"
        ? "16px 16px"
        : settings.wallpaperPattern === "grid"
          ? "24px 24px"
          : undefined,
  };
}

export function playRetroSound(kind: "chime" | "beep" | "chord"): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      kind === "chime"
        ? [523.25, 659.25, 783.99]
        : kind === "chord"
          ? [392.0, 493.88, 587.33]
          : [880];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "beep" ? "square" : "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.08, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.36);
    });
  } catch {
    // Audio playback may be blocked until user gesture
  }
}
