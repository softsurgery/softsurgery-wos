import React from "react";

interface IconProps {
  size?: number;
}

interface Win98IconProps {
  name:
    | "computer"
    | "folder"
    | "new-folder"
    | "globe"
    | "help"
    | "settings"
    | "warning"
    | "share"
    | "admin"
    | "key";
  size: number;
}

function Win98Icon({ name, size }: Win98IconProps) {
  const variant = size <= 20 ? 16 : 32;
  return (
    <img
      src={`/icons/${name}-${variant}.png`}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      draggable={false}
      style={{
        width: size,
        height: size,
        imageRendering: "pixelated",
        objectFit: "contain",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

export function WindowsLogoIcon({ size = 16 }: IconProps) {
  return (
    <img
      src="/logo.png"
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      draggable={false}
      style={{
        width: size,
        height: size,
        imageRendering: "pixelated",
        objectFit: "contain",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

export function ComputerIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="computer" size={size} />;
}

export function FolderIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="folder" size={size} />;
}

export function NewFolderIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="new-folder" size={size} />;
}

export function GlobeIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="globe" size={size} />;
}

export function HelpIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="help" size={size} />;
}

export function SettingsIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="settings" size={size} />;
}

export function WarningIcon({ size = 32 }: IconProps) {
  return <Win98Icon name="warning" size={size} />;
}

export function ShareBadgeIcon({ size = 10 }: IconProps) {
  return <Win98Icon name="share" size={size} />;
}

export function AdminIcon({ size = 16 }: IconProps) {
  return <Win98Icon name="admin" size={size} />;
}

export function KeyIcon({ size = 16 }: IconProps) {
  return <Win98Icon name="key" size={size} />;
}
