"use client";

import React, { useState } from "react";
import type { Group, LayoutType, UrlEntry } from "@/types";
import { UrlPreviewCard } from "./UrlPreviewCard";
import { GlobeIcon } from "@/desktop/components/icons";

interface GroupWindowContentProps {
  group: Group;
  isReadOnly: boolean;
  onChangeLayout: (layout: LayoutType) => void;
  onAddUrl: () => void;
  onEditUrl: (index: number, entry: UrlEntry) => void;
  onDeleteUrl: (index: number, entry: UrlEntry) => void;
  onOpenUrl: (entry: UrlEntry) => void;
  onEditGroup: () => void;
  onDeleteGroup: () => void;
  onShareGroup: () => void;
}

const LAYOUT_OPTIONS: { value: LayoutType; label: string }[] = [
  { value: "lg", label: "Large" },
  { value: "md", label: "Medium" },
  { value: "sm", label: "Small" },
  { value: "list", label: "List" },
];

export function GroupWindowContent({
  group,
  isReadOnly,
  onChangeLayout,
  onAddUrl,
  onEditUrl,
  onDeleteUrl,
  onOpenUrl,
  onEditGroup,
  onDeleteGroup,
  onShareGroup,
}: GroupWindowContentProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const layout: LayoutType = group.layout || "md";

  return (
    <>
      <div className="win98-toolbar">
        {!isReadOnly && (
          <>
            <button
              type="button"
              className="win98-toolbar-btn"
              onClick={onAddUrl}
            >
              + Add URL
            </button>
            <button
              type="button"
              className="win98-toolbar-btn"
              onClick={onEditGroup}
            >
              Properties
            </button>
            <button
              type="button"
              className="win98-toolbar-btn"
              onClick={onShareGroup}
            >
              {group.isPublic ? "Share Link" : "Share..."}
            </button>
            <button
              type="button"
              className="win98-toolbar-btn"
              onClick={onDeleteGroup}
            >
              Delete
            </button>
            <div className="win98-toolbar-sep" aria-hidden="true" />
          </>
        )}

        <button
          type="button"
          className="win98-toolbar-btn"
          onClick={() => setRefreshKey((k) => k + 1)}
          title="Reload all previews"
        >
          Refresh
        </button>

        <div className="win98-toolbar-sep" aria-hidden="true" />

        {LAYOUT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`win98-toolbar-btn${
              layout === opt.value ? " is-active" : ""
            }`}
            onClick={() => onChangeLayout(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {isReadOnly && (
        <div className="win98-notice">
          <span>Viewing a shared public group (read-only).</span>
        </div>
      )}

      <div className={`win98-viewport${layout === "list" ? " is-flush" : ""}`}>
        {group.urls.length === 0 ? (
          <div className="win98-empty">
            <GlobeIcon size={32} />
            <strong>This folder is empty.</strong>
            <p>
              {isReadOnly
                ? "No websites have been added to this group yet."
                : "Click \"+ Add URL\" to start visualizing websites in this group."}
            </p>
            {!isReadOnly && (
              <button type="button" onClick={onAddUrl}>
                + Add URL
              </button>
            )}
          </div>
        ) : layout === "list" ? (
          <div style={{ overflow: "auto", flex: 1 }}>
            <table className="win98-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Address</th>
                  <th style={{ width: "180px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {group.urls.map((entry, index) => (
                  <tr key={`${entry.url}-${index}`}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <GlobeIcon size={14} />
                        <span>{entry.name || entry.url}</span>
                      </div>
                    </td>
                    <td>{entry.url}</td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          type="button"
                          className="win98-toolbar-btn"
                          onClick={() => onOpenUrl(entry)}
                        >
                          Open
                        </button>
                        {!isReadOnly && (
                          <>
                            <button
                              type="button"
                              className="win98-toolbar-btn"
                              onClick={() => onEditUrl(index, entry)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="win98-toolbar-btn"
                              onClick={() => onDeleteUrl(index, entry)}
                            >
                              Del
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={`win98-url-grid layout-${layout}`}>
            {group.urls.map((entry, index) => (
              <UrlPreviewCard
                key={`${entry.url}-${index}`}
                url={entry.url}
                name={entry.name}
                pointToCenter={entry.pointToCenter}
                isReadOnly={isReadOnly}
                refreshKey={refreshKey}
                onOpen={() => onOpenUrl(entry)}
                onEdit={() => onEditUrl(index, entry)}
                onDelete={() => onDeleteUrl(index, entry)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
