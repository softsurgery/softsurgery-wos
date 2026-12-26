import React from "react";
import { cn } from "cn";

interface LogoProps {
  className?: string;
}

export const Logo = ({ className }: LogoProps) => {
  return (
    <div
      className={cn("flex items-center gap-2.5 text-(--theme-text)", className)}
    >
      <img
        src="/logo.png"
        alt="softsurgery Web OS Logo"
        width={28}
        height={28}
        className="size-7 object-contain"
        style={{ imageRendering: "pixelated" }}
      />
      <span className="text-xl font-semibold tracking-tight">
        softsurgery Web OS
      </span>
    </div>
  );
};

export const Icon = ({ className }: LogoProps) => {
  return (
    <img
      src="/logo.png"
      alt="softsurgery Web OS Icon"
      width={24}
      height={24}
      className={cn("size-6 object-contain", className)}
      style={{ imageRendering: "pixelated" }}
    />
  );
};
