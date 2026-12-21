import React from "react";

interface IconProps {
  size?: number;
}

export function WindowsLogoIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="2" y="2" width="5" height="5" fill="#ff0000" />
      <rect x="9" y="2" width="5" height="5" fill="#008000" />
      <rect x="2" y="9" width="5" height="5" fill="#0000ff" />
      <rect x="9" y="9" width="5" height="5" fill="#ffff00" />
    </svg>
  );
}

export function ComputerIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="4" y="4" width="24" height="17" fill="#000000" />
      <rect x="5" y="5" width="22" height="15" fill="#c0c0c0" />
      <rect x="7" y="7" width="18" height="11" fill="#008080" />
      <rect x="8" y="8" width="16" height="2" fill="#000080" />
      <rect x="9" y="11" width="6" height="5" fill="#ffffff" />
      <rect x="16" y="11" width="7" height="5" fill="#c0c0c0" />
      <rect x="11" y="21" width="10" height="3" fill="#808080" />
      <rect x="6" y="24" width="20" height="5" fill="#000000" />
      <rect x="7" y="25" width="18" height="3" fill="#dfdfdf" />
      <rect x="20" y="26" width="3" height="1" fill="#008000" />
    </svg>
  );
}

export function FolderIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="3" y="7" width="10" height="3" fill="#808000" />
      <rect x="4" y="8" width="8" height="2" fill="#ffff00" />
      <rect x="2" y="10" width="28" height="17" fill="#000000" />
      <rect x="3" y="11" width="26" height="15" fill="#ffcc00" />
      <rect x="3" y="11" width="26" height="2" fill="#ffff99" />
      <rect x="3" y="24" width="26" height="2" fill="#cc9900" />
    </svg>
  );
}

export function NewFolderIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="3" y="7" width="10" height="3" fill="#808000" />
      <rect x="4" y="8" width="8" height="2" fill="#ffff00" />
      <rect x="2" y="10" width="28" height="17" fill="#000000" />
      <rect x="3" y="11" width="26" height="15" fill="#ffcc00" />
      <rect x="3" y="11" width="26" height="2" fill="#ffff99" />
      <rect x="19" y="16" width="11" height="11" fill="#000000" />
      <rect x="20" y="17" width="9" height="9" fill="#008000" />
      <rect x="24" y="19" width="1" height="5" fill="#ffffff" />
      <rect x="22" y="21" width="5" height="1" fill="#ffffff" />
    </svg>
  );
}

export function GlobeIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="8" y="4" width="16" height="24" fill="#000080" />
      <rect x="4" y="8" width="24" height="16" fill="#000080" />
      <rect x="6" y="6" width="20" height="20" fill="#1084d0" />
      <rect x="10" y="7" width="12" height="18" fill="#1084d0" />
      <rect x="12" y="9" width="6" height="4" fill="#00a000" />
      <rect x="16" y="13" width="7" height="5" fill="#00a000" />
      <rect x="9" y="18" width="5" height="5" fill="#00a000" />
      <rect x="5" y="15" width="22" height="2" fill="#ffff00" />
      <rect x="7" y="13" width="4" height="2" fill="#ffff00" />
      <rect x="21" y="17" width="4" height="2" fill="#ffff00" />
    </svg>
  );
}

export function HelpIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="6" y="4" width="20" height="24" fill="#000000" />
      <rect x="7" y="5" width="18" height="22" fill="#ffff00" />
      <rect x="7" y="5" width="3" height="22" fill="#808000" />
      <rect x="9" y="5" width="1" height="22" fill="#c0c000" />
      <rect x="11" y="7" width="12" height="18" fill="#ffffff" />
      <rect x="14" y="10" width="6" height="2" fill="#000080" />
      <rect x="18" y="12" width="2" height="3" fill="#000080" />
      <rect x="16" y="14" width="2" height="3" fill="#000080" />
      <rect x="16" y="19" width="2" height="2" fill="#000080" />
    </svg>
  );
}

export function SettingsIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="13" y="3" width="6" height="26" fill="#000000" />
      <rect x="3" y="13" width="26" height="6" fill="#000000" />
      <rect x="7" y="7" width="18" height="18" fill="#000000" />
      <rect x="14" y="4" width="4" height="24" fill="#808080" />
      <rect x="4" y="14" width="24" height="4" fill="#808080" />
      <rect x="8" y="8" width="16" height="16" fill="#c0c0c0" />
      <rect x="12" y="12" width="8" height="8" fill="#008080" />
      <rect x="13" y="13" width="6" height="6" fill="#dfdfdf" />
      <rect x="14" y="14" width="4" height="4" fill="#000080" />
    </svg>
  );
}

export function WarningIcon({ size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <polygon points="16,3 29,27 3,27" fill="#000000" />
      <polygon points="16,6 27,26 5,26" fill="#ffff00" />
      <rect x="15" y="12" width="2" height="8" fill="#000000" />
      <rect x="15" y="22" width="2" height="2" fill="#000000" />
    </svg>
  );
}

export function ShareBadgeIcon({ size = 10 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="1" y="1" width="8" height="8" fill="#1084d0" />
      <rect x="3" y="2" width="4" height="1" fill="#ffffff" />
      <rect x="2" y="4" width="6" height="2" fill="#00cc00" />
      <rect x="3" y="7" width="4" height="1" fill="#ffffff" />
    </svg>
  );
}

export function AdminIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="2" y="2" width="12" height="12" fill="#000000" />
      <rect x="3" y="3" width="10" height="10" fill="#dfdfdf" />
      <rect x="3" y="3" width="10" height="3" fill="#000080" />
      <rect x="5" y="8" width="6" height="1" fill="#000000" />
      <rect x="5" y="10" width="4" height="1" fill="#808080" />
    </svg>
  );
}

export function KeyIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="2" y="5" width="5" height="6" fill="#000000" />
      <rect x="3" y="6" width="3" height="4" fill="#ffff00" />
      <rect x="4" y="7" width="1" height="2" fill="#000000" />
      <rect x="7" y="7" width="7" height="2" fill="#ffff00" />
      <rect x="11" y="9" width="1" height="2" fill="#808000" />
      <rect x="13" y="9" width="1" height="2" fill="#808000" />
    </svg>
  );
}
