"use client";

import React, { useState } from "react";
import { useCheckFrameableQuery } from "@/api/queries";

interface BrowserWindowContentProps {
  initialUrl: string;
  title?: string;
}

export function BrowserWindowContent({
  initialUrl,
  title,
}: BrowserWindowContentProps) {
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const [addressInput, setAddressInput] = useState(initialUrl);
  const [reloadKey, setReloadKey] = useState(0);
  const [forceProxy, setForceProxy] = useState<boolean | null>(null);

  const {
    data: frameableData,
    isPending,
    isError,
  } = useCheckFrameableQuery(currentUrl);

  const autoUseProxy = isError
    ? true
    : frameableData
      ? !frameableData.frameable
      : false;

  const useProxy = forceProxy !== null ? forceProxy : autoUseProxy;
  const iframeSrc = useProxy
    ? `/api/proxy?url=${encodeURIComponent(currentUrl)}`
    : currentUrl;

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let nextUrl = addressInput.trim();
    if (!nextUrl) return;
    if (!nextUrl.startsWith("http://") && !nextUrl.startsWith("https://")) {
      nextUrl = `https://${nextUrl}`;
    }
    setCurrentUrl(nextUrl);
    setAddressInput(nextUrl);
    setForceProxy(null);
    setReloadKey((k) => k + 1);
  };

  return (
    <>
      <div className="win98-toolbar">
        <button
          type="button"
          className="win98-toolbar-btn"
          onClick={() => setReloadKey((k) => k + 1)}
        >
          Refresh
        </button>
        <button
          type="button"
          className={`win98-toolbar-btn${useProxy ? " is-active" : ""}`}
          onClick={() => setForceProxy((prev) => !(prev ?? autoUseProxy))}
          title="Toggle server proxy for X-Frame-Options blocked sites"
        >
          {useProxy ? "Mode: Proxy" : "Mode: Direct"}
        </button>
        <div className="win98-toolbar-sep" aria-hidden="true" />
        <a
          href={currentUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: "none" }}
        >
          <button type="button" className="win98-toolbar-btn">
            Open External ↗
          </button>
        </a>
      </div>

      <form className="win98-address-bar" onSubmit={handleNavigate}>
        <label htmlFor="win98-ie-address" className="win98-address-label">
          Address:
        </label>
        <input
          id="win98-ie-address"
          className="win98-address-input"
          type="text"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
        />
        <button type="submit" className="win98-toolbar-btn">
          Go
        </button>
      </form>

      <div className="win98-viewport is-flush">
        {isPending && forceProxy === null ? (
          <div className="win98-empty">
            <div className="win98-loading-bar" aria-hidden="true" />
            <span>Opening page {currentUrl}...</span>
          </div>
        ) : (
          <iframe
            key={`${iframeSrc}-${reloadKey}`}
            src={iframeSrc}
            title={title || currentUrl}
            className="win98-browser-iframe"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        )}
      </div>
    </>
  );
}
