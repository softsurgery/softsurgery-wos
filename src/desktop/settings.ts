"use client";

import { useEffect, useState } from "react";

export type DesktopPattern = "none" | "dots" | "grid" | "diagonal";
export type DesktopFontMode = "classic" | "sans" | "mono";

export interface DesktopSettings {
  wallpaperColor: string;
  wallpaperPattern: DesktopPattern;
  clock24h: boolean;
  showIconShadow: boolean;
  soundsEnabled: boolean;
  fontMode: DesktopFontMode;
}

export const DEFAULT_DESKTOP_SETTINGS: DesktopSettings = {
  wallpaperColor: "#008080",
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
    return {
      wallpaperColor:
        typeof parsed.wallpaperColor === "string" &&
        /^#[0-9a-fA-F]{6}$/.test(parsed.wallpaperColor)
          ? parsed.wallpaperColor
          : DEFAULT_DESKTOP_SETTINGS.wallpaperColor,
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
