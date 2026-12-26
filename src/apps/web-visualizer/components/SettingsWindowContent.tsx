"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import type { Group } from "@/types";
import { groups as groupsApi } from "@/api/groups";
import { users as usersApi } from "@/api/users";

interface SettingsWindowContentProps {
  groups: Group[];
  userEmail?: string | null;
  isReadOnly: boolean;
  onImportGroups: (groups: Group[]) => void;
  onClose: () => void;
}

export function SettingsWindowContent({
  groups,
  userEmail,
  isReadOnly,
  onImportGroups,
  onClose,
}: SettingsWindowContentProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleExport = async () => {
    setIsBusy(true);
    setStatusMessage(null);
    try {
      let exportData = groups;
      if (!isReadOnly) {
        const data = await groupsApi.findPaginated({ limit: 1000 });
        if (data.docs) exportData = data.docs;
      }
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "groups-export.json";
      link.click();
      URL.revokeObjectURL(url);
      setStatusMessage("Exported groups to groups-export.json.");
    } catch {
      setStatusMessage("Failed to export groups.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setIsBusy(true);
    setStatusMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        throw new Error("Invalid JSON format: expected an array of groups.");
      }
      const migrated: Group[] = parsed.map((g: any) => ({
        ...g,
        id: String(g.id || g.uuid || crypto.randomUUID()),
        urls: (g.urls || []).map((u: any) =>
          typeof u === "string" ? { url: u, name: u } : u,
        ),
      }));
      await groupsApi.sync(migrated);
      onImportGroups(migrated);
      setStatusMessage(`Imported ${migrated.length} group(s) successfully.`);
    } catch (error: any) {
      setStatusMessage(error?.message || "Failed to import JSON file.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await usersApi.logout();
    } finally {
      window.location.href = "/admin/login?redirect=/";
    }
  };

  return (
    <>
      <div style={{ flex: 1, overflowY: "auto" }}>
        <fieldset className="win98-settings-group">
          <legend>Account</legend>
          <p style={{ margin: "4px 0" }}>
            {userEmail ? (
              <>
                Signed in as: <strong>{userEmail}</strong>
              </>
            ) : (
              "Not signed in (Guest / Shared View)"
            )}
          </p>
          <div className="win98-settings-row">
            <Link href="/admin" style={{ textDecoration: "none" }}>
              <button type="button">Open Payload Admin</button>
            </Link>
            {userEmail ? (
              <button type="button" onClick={handleLogout}>
                Log Off
              </button>
            ) : (
              <Link
                href="/admin/login?redirect=/"
                style={{ textDecoration: "none" }}
              >
                <button type="button">Sign In</button>
              </Link>
            )}
          </div>
        </fieldset>

        <fieldset className="win98-settings-group">
          <legend>Data Management (Import / Export)</legend>
          <p style={{ margin: "4px 0" }}>
            Back up your groups and URLs as JSON, or restore from an exported
            file.
          </p>
          <div className="win98-settings-row">
            <button type="button" onClick={handleExport} disabled={isBusy}>
              Export JSON
            </button>
            {!isReadOnly && (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                >
                  Import JSON
                </button>
                <input
                  type="file"
                  accept=".json"
                  style={{ display: "none" }}
                  ref={fileInputRef}
                  onChange={handleImport}
                />
              </>
            )}
          </div>
          {statusMessage && (
            <p style={{ margin: "8px 0 0 0", color: "#000080" }}>
              {statusMessage}
            </p>
          )}
        </fieldset>
      </div>

      <div className="win98-actions-row">
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </>
  );
}
