"use client";

import React, { useEffect, useState } from "react";
import type { Group, UrlEntry } from "@/types";
import { ConfirmDialog } from "@/desktop/components/ConfirmDialog";
import {
  FolderIcon,
  SettingsIcon,
  ShareBadgeIcon,
} from "@/desktop/components/icons";
import { useVisualizerStore } from "./hooks/useVisualizer";
import { GroupWindowContent } from "./components/GroupWindowContent";
import { SettingsWindowContent } from "./components/SettingsWindowContent";
import {
  GroupDialog,
  ShareDialog,
  UrlDialog,
} from "./components/DialogWindows";

type ModalState =
  | { type: "none" }
  | { type: "create-group" }
  | { type: "edit-group"; group: Group }
  | { type: "delete-group"; group: Group }
  | { type: "share-group"; groupId: string }
  | { type: "create-url"; groupId: string }
  | { type: "edit-url"; groupId: string; index: number; entry: UrlEntry }
  | { type: "delete-url"; groupId: string; index: number; entry: UrlEntry };

interface WebVisualizerAppProps {
  userEmail?: string | null;
  isSharedMode?: boolean;
  shareUuid?: string;
  onOpenUrl: (entry: UrlEntry) => void;
  onCloseApp: () => void;
}

export function WebVisualizerApp({
  userEmail,
  isSharedMode = false,
  shareUuid,
  onOpenUrl,
  onCloseApp,
}: WebVisualizerAppProps) {
  const {
    groups,
    activeGroupId,
    isInitialized,
    isReadOnly: storeReadOnly,
    initialize,
    addGroup,
    editGroup,
    deleteGroup,
    setActiveGroupId,
    addUrl,
    editUrl,
    deleteUrl,
    importGroups,
    changeGroupLayout,
  } = useVisualizerStore();

  const isReadOnly = Boolean(isSharedMode || storeReadOnly);
  const [activeView, setActiveView] = useState<"group" | "settings">("group");
  const [modal, setModal] = useState<ModalState>({ type: "none" });

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // If opened from a shared link, focus that group once initialized
  useEffect(() => {
    if (!isInitialized || !isSharedMode || !shareUuid) return;
    const match = groups.find(
      (g) => g.uuid === shareUuid || String(g.id) === shareUuid,
    );
    if (match && match.id !== activeGroupId) {
      setActiveGroupId(match.id);
    }
  }, [activeGroupId, groups, isInitialized, isSharedMode, setActiveGroupId, shareUuid]);

  const activeGroup =
    groups.find((g) => g.id === activeGroupId) ?? groups[0] ?? null;

  const activeShareGroup =
    modal.type === "share-group"
      ? groups.find((g) => g.id === modal.groupId) ?? null
      : null;

  return (
    <div className="win98-app-split">
      {/* Left Pane: Groups list + app actions */}
      <aside className="win98-app-sidebar">
        <div className="win98-app-sidebar-header">
          <span>Groups ({groups.length})</span>
          {!isReadOnly && (
            <button
              type="button"
              className="win98-mini-btn"
              title="New Group"
              aria-label="New Group"
              onClick={() => setModal({ type: "create-group" })}
            >
              +
            </button>
          )}
        </div>

        <div className="win98-app-sidebar-list">
          {!isInitialized ? (
            <div className="win98-app-sidebar-empty">Loading...</div>
          ) : groups.length === 0 ? (
            <div className="win98-app-sidebar-empty">No groups yet</div>
          ) : (
            groups.map((group) => {
              const isSelected =
                activeView === "group" && activeGroup?.id === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  className={`win98-app-sidebar-item${
                    isSelected ? " is-selected" : ""
                  }`}
                  onClick={() => {
                    setActiveGroupId(group.id);
                    setActiveView("group");
                  }}
                  title={group.name}
                >
                  <span className="win98-app-sidebar-item-icon">
                    <FolderIcon size={16} />
                    {group.isPublic && (
                      <span
                        className="win98-app-sidebar-share-dot"
                        title="Public shared group"
                      >
                        <ShareBadgeIcon size={8} />
                      </span>
                    )}
                  </span>
                  <span className="win98-app-sidebar-item-name">
                    {group.name}
                  </span>
                  <span className="win98-app-sidebar-item-count">
                    {group.urls.length}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="win98-app-sidebar-footer">
          {!isReadOnly && (
            <button
              type="button"
              className="win98-toolbar-btn"
              style={{ width: "100%", justifyContent: "flex-start" }}
              onClick={() => setModal({ type: "create-group" })}
            >
              + New Group
            </button>
          )}
          <button
            type="button"
            className={`win98-toolbar-btn${
              activeView === "settings" ? " is-active" : ""
            }`}
            style={{ width: "100%", justifyContent: "flex-start" }}
            onClick={() =>
              setActiveView((v) => (v === "settings" ? "group" : "settings"))
            }
          >
            <SettingsIcon size={14} />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Right Pane: Active group or settings */}
      <section className="win98-app-main">
        {activeView === "settings" ? (
          <SettingsWindowContent
            groups={groups}
            userEmail={userEmail}
            isReadOnly={isReadOnly}
            onImportGroups={importGroups}
            onClose={() => {
              if (groups.length > 0) {
                setActiveView("group");
              } else {
                onCloseApp();
              }
            }}
          />
        ) : !isInitialized ? (
          <div className="win98-viewport">
            <div className="win98-empty">
              <div className="win98-loading-bar" aria-hidden="true" />
              <span>Loading Web Visualizer groups...</span>
            </div>
          </div>
        ) : !activeGroup ? (
          <div className="win98-viewport">
            <div className="win98-empty">
              <FolderIcon size={32} />
              <strong>No groups found.</strong>
              <p>
                {isReadOnly
                  ? "The shared group could not be found or is no longer public."
                  : "Create your first group to start organizing and visualizing websites."}
              </p>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setModal({ type: "create-group" })}
                >
                  + New Group
                </button>
              )}
            </div>
          </div>
        ) : (
          <GroupWindowContent
            group={activeGroup}
            isReadOnly={isReadOnly}
            onChangeLayout={(layout) =>
              changeGroupLayout(activeGroup.id, layout)
            }
            onAddUrl={() =>
              setModal({ type: "create-url", groupId: activeGroup.id })
            }
            onEditUrl={(index, entry) =>
              setModal({
                type: "edit-url",
                groupId: activeGroup.id,
                index,
                entry,
              })
            }
            onDeleteUrl={(index, entry) =>
              setModal({
                type: "delete-url",
                groupId: activeGroup.id,
                index,
                entry,
              })
            }
            onOpenUrl={onOpenUrl}
            onEditGroup={() =>
              setModal({ type: "edit-group", group: activeGroup })
            }
            onDeleteGroup={() =>
              setModal({ type: "delete-group", group: activeGroup })
            }
            onShareGroup={() =>
              setModal({ type: "share-group", groupId: activeGroup.id })
            }
          />
        )}
      </section>

      {/* Modals scoped to Web Visualizer */}
      {modal.type === "create-group" && (
        <GroupDialog
          mode="create"
          onCancel={() => setModal({ type: "none" })}
          onSubmit={(name, isPublic) => {
            addGroup(name, isPublic);
            setActiveView("group");
            setModal({ type: "none" });
          }}
        />
      )}

      {modal.type === "edit-group" && (
        <GroupDialog
          mode="edit"
          initialName={modal.group.name}
          initialIsPublic={Boolean(modal.group.isPublic)}
          onCancel={() => setModal({ type: "none" })}
          onSubmit={(name, isPublic) => {
            editGroup(modal.group.id, name, isPublic);
            setModal({ type: "none" });
          }}
        />
      )}

      {modal.type === "delete-group" && (
        <ConfirmDialog
          title="Confirm Folder Delete"
          message={`Are you sure you want to delete the group "${modal.group.name}" and all ${modal.group.urls.length} URL(s) inside it?`}
          confirmLabel="Delete"
          onCancel={() => setModal({ type: "none" })}
          onConfirm={() => {
            deleteGroup(modal.group.id);
            setModal({ type: "none" });
          }}
        />
      )}

      {modal.type === "share-group" && activeShareGroup && (
        <ShareDialog
          groupName={activeShareGroup.name}
          shareUuid={activeShareGroup.uuid || activeShareGroup.id}
          isPublic={Boolean(activeShareGroup.isPublic)}
          onMakePublic={
            isReadOnly
              ? undefined
              : () =>
                  editGroup(activeShareGroup.id, activeShareGroup.name, true)
          }
          onClose={() => setModal({ type: "none" })}
        />
      )}

      {modal.type === "create-url" && (
        <UrlDialog
          mode="create"
          onCancel={() => setModal({ type: "none" })}
          onSubmit={(url, name, pointToCenter) => {
            setActiveGroupId(modal.groupId);
            addUrl(url, name, pointToCenter);
            setModal({ type: "none" });
          }}
        />
      )}

      {modal.type === "edit-url" && (
        <UrlDialog
          mode="edit"
          initialName={modal.entry.name}
          initialUrl={modal.entry.url}
          initialPointToCenter={Boolean(modal.entry.pointToCenter)}
          onCancel={() => setModal({ type: "none" })}
          onSubmit={(url, name, pointToCenter) => {
            setActiveGroupId(modal.groupId);
            editUrl(modal.index, url, name, pointToCenter);
            setModal({ type: "none" });
          }}
        />
      )}

      {modal.type === "delete-url" && (
        <ConfirmDialog
          title="Confirm URL Delete"
          message={`Remove "${modal.entry.name || modal.entry.url}" from this group?`}
          confirmLabel="Delete"
          onCancel={() => setModal({ type: "none" })}
          onConfirm={() => {
            setActiveGroupId(modal.groupId);
            deleteUrl(modal.index);
            setModal({ type: "none" });
          }}
        />
      )}
    </div>
  );
}
