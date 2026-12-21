import type { Metadata } from "next";
import "98.css";
import "./desktop.css";

export const metadata: Metadata = {
  title: "Web Visualizer 98",
  description:
    "Web Visualizer reimagined as a classic Windows 98 desktop built with Next.js, Payload CMS, and 98.css",
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
    ],
    apple: "/logo.svg",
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
