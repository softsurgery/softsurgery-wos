import type { Metadata } from "next";
import "98.css";
import "./desktop.css";

export const metadata: Metadata = {
  title: "softsurgery Web OS",
  description:
    "softsurgery Web OS — a classic Windows 98 style web desktop environment hosting apps like Web Visualizer, built with Next.js, Payload CMS, and 98.css",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function DesktopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="win98-body">{children}</body>
    </html>
  );
}
