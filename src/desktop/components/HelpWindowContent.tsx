"use client";

import React, { useMemo, useState } from "react";

type HelpTab = "contents" | "index" | "search";

interface HelpTopic {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  body: React.ReactNode;
}

interface HelpTreeNode {
  id: string;
  label: string;
  topicId?: string;
  children?: HelpTreeNode[];
}

/* Classic Windows 98 Help icons */
function BookClosedIcon() {
  return (
    <img
      src="/icons/help-book-closed-16.png"
      alt=""
      width={16}
      height={16}
      aria-hidden="true"
      draggable={false}
      style={{
        width: 16,
        height: 16,
        imageRendering: "pixelated",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

function BookOpenIcon() {
  return (
    <img
      src="/icons/help-book-open-16.png"
      alt=""
      width={16}
      height={16}
      aria-hidden="true"
      draggable={false}
      style={{
        width: 16,
        height: 16,
        imageRendering: "pixelated",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

function TopicPageIcon() {
  return (
    <img
      src="/icons/help-page-16.png"
      alt=""
      width={16}
      height={16}
      aria-hidden="true"
      draggable={false}
      style={{
        width: 16,
        height: 16,
        imageRendering: "pixelated",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

function ToolbarHideIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="1" y="2" width="14" height="12" fill="#000000" />
      <rect x="2" y="3" width="5" height="10" fill={hidden ? "#c0c0c0" : "#ffffff"} />
      <rect x="8" y="3" width="6" height="10" fill="#ffffff" />
      <path d={hidden ? "M4 6 L6 8 L4 10" : "M6 6 L4 8 L6 10"} fill="none" stroke="#000000" strokeWidth="1" />
    </svg>
  );
}

function ToolbarBackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="6" y="7" width="7" height="2" fill="currentColor" />
      <rect x="5" y="6" width="2" height="4" fill="currentColor" />
      <rect x="4" y="7" width="2" height="2" fill="currentColor" />
      <rect x="6" y="5" width="1" height="1" fill="currentColor" />
      <rect x="6" y="10" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

function ToolbarForwardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="3" y="7" width="7" height="2" fill="currentColor" />
      <rect x="9" y="6" width="2" height="4" fill="currentColor" />
      <rect x="10" y="7" width="2" height="2" fill="currentColor" />
      <rect x="9" y="5" width="1" height="1" fill="currentColor" />
      <rect x="9" y="10" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

function ToolbarOptionsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="2" y="2" width="12" height="12" fill="#000000" />
      <rect x="3" y="3" width="10" height="10" fill="#dfdfdf" />
      <rect x="4" y="5" width="8" height="2" fill="#000080" />
      <rect x="4" y="9" width="5" height="1" fill="#000000" />
      <rect x="4" y="11" width="7" height="1" fill="#000000" />
    </svg>
  );
}

function ToolbarWebHelpIcon() {
  return (
    <img
      src="/icons/globe-16.png"
      alt=""
      width={16}
      height={16}
      aria-hidden="true"
      draggable={false}
      style={{
        width: 16,
        height: 16,
        imageRendering: "pixelated",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

function TroubleshooterContent() {
  const [selected, setSelected] = useState("iframe");
  const [showAnswer, setShowAnswer] = useState(false);

  const answers: Record<string, { title: string; steps: string[] }> = {
    iframe: {
      title: "A website preview appears blank or blocked",
      steps: [
        "Click the preview card to open it in the built-in Web Browser window.",
        "Click 'Mode: Proxy' in the toolbar to bypass X-Frame-Options or CSP headers.",
        "If the site still blocks embedding, click 'Open External ↗' to view it in a new tab.",
      ],
    },
    icons: {
      title: "Desktop icons are overlapping or misplaced",
      steps: [
        "Right-click an empty area of the desktop.",
        "Select 'Arrange Icons' to snap every shortcut back to the default grid.",
        "To reset one shortcut, right-click it and choose 'Reset Position'.",
      ],
    },
    share: {
      title: "A shared group link cannot be opened",
      steps: [
        "Open Web Visualizer and select the group.",
        "Click 'Share...' in the toolbar and verify the group is marked as Public.",
        "Copy the generated /share/<uuid> link again and share it.",
      ],
    },
    admin: {
      title: "Cannot sign in or open Payload Admin",
      steps: [
        "Make sure the backend database (Postgres) is running and reachable.",
        "Use the Start menu or desktop right-click menu to open Payload Admin (/admin).",
        "If you see a stale session, click 'Log Off' from the Start menu and sign in again.",
      ],
    },
  };

  const activeAnswer = answers[selected];

  return (
    <div className="win98-help-doc">
      <h3>softsurgery Web OS Troubleshooter</h3>
      {!showAnswer ? (
        <>
          <p><strong>What type of problem are you having?</strong></p>
          <div className="win98-help-radio-list">
            <label className="win98-help-radio">
              <input
                type="radio"
                name="troubleshooter"
                value="iframe"
                checked={selected === "iframe"}
                onChange={() => setSelected("iframe")}
              />
              <span>A website preview is blank or blocked by iframe headers.</span>
            </label>
            <label className="win98-help-radio">
              <input
                type="radio"
                name="troubleshooter"
                value="icons"
                checked={selected === "icons"}
                onChange={() => setSelected("icons")}
              />
              <span>Desktop icons are overlapping or out of place.</span>
            </label>
            <label className="win98-help-radio">
              <input
                type="radio"
                name="troubleshooter"
                value="share"
                checked={selected === "share"}
                onChange={() => setSelected("share")}
              />
              <span>My shared group link is not accessible to others.</span>
            </label>
            <label className="win98-help-radio">
              <input
                type="radio"
                name="troubleshooter"
                value="admin"
                checked={selected === "admin"}
                onChange={() => setSelected("admin")}
              />
              <span>I cannot sign in or access Payload Admin.</span>
            </label>
          </div>
          <div style={{ marginTop: 14 }}>
            <button type="button" onClick={() => setShowAnswer(true)}>
              Next &gt;
            </button>
          </div>
        </>
      ) : (
        <>
          <p><strong>{activeAnswer.title}</strong></p>
          <ol>
            {activeAnswer.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          <div style={{ marginTop: 14 }}>
            <button type="button" onClick={() => setShowAnswer(false)}>
              &lt; Back to Questions
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const HELP_TOPICS: HelpTopic[] = [
  {
    id: "welcome",
    title: "Getting Started with softsurgery Web OS",
    category: "Getting Started",
    keywords: ["welcome", "start", "desktop", "os", "softsurgery", "overview"],
    body: (
      <div className="win98-help-doc">
        <h3>Welcome to softsurgery Web OS</h3>
        <p>
          A classic <strong>Windows 98</strong> style web desktop environment built with{" "}
          <strong>Next.js 16</strong>, <strong>Payload CMS</strong>, and{" "}
          <strong>98.css</strong>. It hosts modular web applications such as{" "}
          <strong>Web Visualizer</strong>.
        </p>
        <ul>
          <li><strong>Select an icon:</strong> Single-click any desktop shortcut.</li>
          <li><strong>Move an icon:</strong> Drag it anywhere on the desktop; it snaps to the grid and saves automatically.</li>
          <li><strong>Open an app:</strong> Double-click an icon, press Enter, or right-click and choose <strong>Open</strong>.</li>
          <li><strong>Context menu:</strong> Right-click the desktop to arrange icons, refresh, launch apps, or open Payload Admin.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "windows",
    title: "Moving and Resizing Windows",
    category: "Getting Started",
    keywords: ["window", "resize", "drag", "move", "maximize", "minimize", "taskbar"],
    body: (
      <div className="win98-help-doc">
        <h3>Moving and Resizing Windows</h3>
        <ul>
          <li><strong>Move:</strong> Drag any window&apos;s title bar to reposition it.</li>
          <li><strong>Resize:</strong> Drag any edge or corner (all 8 directions are supported) or the bottom-right grip.</li>
          <li><strong>Maximize / Restore:</strong> Double-click the title bar or click the maximize button.</li>
          <li><strong>Minimize / Switch:</strong> Click the minimize button or toggle the window from the bottom taskbar.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "web-visualizer",
    title: "Using Web Visualizer",
    category: "Applications",
    keywords: ["web visualizer", "groups", "urls", "preview", "iframe", "grid"],
    body: (
      <div className="win98-help-doc">
        <h3>Using Web Visualizer</h3>
        <p>Organize websites into groups and preview them side by side.</p>
        <ul>
          <li><strong>Create a group:</strong> Click <strong>+ New Group</strong> in the left sidebar.</li>
          <li><strong>Add URLs:</strong> Select a group and click <strong>Add URL</strong> in the toolbar.</li>
          <li><strong>Change layout:</strong> Switch between Large, Medium, Small, and List views.</li>
          <li><strong>Full view:</strong> Click any preview card to open it in the built-in Web Browser window.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "sharing",
    title: "Sharing Groups",
    category: "Applications",
    keywords: ["share", "public", "link", "read-only", "uuid"],
    body: (
      <div className="win98-help-doc">
        <h3>Sharing Groups</h3>
        <ul>
          <li>Open a group inside <strong>Web Visualizer</strong>.</li>
          <li>Click <strong>Share...</strong> in the toolbar.</li>
          <li>Enable <strong>Public</strong> visibility to generate a read-only <code>/share/&lt;uuid&gt;</code> URL.</li>
          <li>Copy and send the link to anyone — guests can view without signing in.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "troubleshooter",
    title: "Troubleshooting Wizard",
    category: "Troubleshooting",
    keywords: ["troubleshooter", "help", "problem", "proxy", "blocked", "blank", "error", "admin"],
    body: <TroubleshooterContent />,
  },
  {
    id: "about",
    title: "About softsurgery Web OS",
    category: "System",
    keywords: ["about", "version", "payload", "nextjs", "98.css"],
    body: (
      <div className="win98-help-doc">
        <h3>About softsurgery Web OS</h3>
        <p>Version 2.0 (Windows 98 Edition)</p>
        <p>
          Powered by <strong>Next.js 16</strong>, <strong>Payload CMS</strong>, and{" "}
          <strong>98.css</strong>.
        </p>
        <p>
          Manage users, groups, and backend settings anytime at <code>/admin</code>.
        </p>
      </div>
    ),
  },
];

const HELP_TREE: HelpTreeNode[] = [
  {
    id: "cat-start",
    label: "Getting Started",
    children: [
      { id: "node-welcome", label: "Welcome to softsurgery Web OS", topicId: "welcome" },
      { id: "node-windows", label: "Moving and Resizing Windows", topicId: "windows" },
    ],
  },
  {
    id: "cat-apps",
    label: "Applications",
    children: [
      { id: "node-wv", label: "Web Visualizer", topicId: "web-visualizer" },
      { id: "node-share", label: "Sharing Groups", topicId: "sharing" },
    ],
  },
  {
    id: "cat-trouble",
    label: "Troubleshooting",
    children: [
      { id: "node-wizard", label: "Troubleshooter Wizard", topicId: "troubleshooter" },
    ],
  },
  { id: "node-about", label: "About softsurgery Web OS", topicId: "about" },
];

interface HelpWindowContentProps {
  onClose?: () => void;
}

export function HelpWindowContent({ onClose: _onClose }: HelpWindowContentProps) {
  const [activeTab, setActiveTab] = useState<HelpTab>("contents");
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    "cat-start": true,
    "cat-apps": true,
    "cat-trouble": true,
  });
  const [history, setHistory] = useState<string[]>(["troubleshooter"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [indexFilter, setIndexFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const activeTopicId = history[historyIndex] ?? "welcome";
  const activeTopic =
    HELP_TOPICS.find((t) => t.id === activeTopicId) ?? HELP_TOPICS[0];

  const navigateToTopic = (topicId: string) => {
    if (topicId === activeTopicId) return;
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(topicId);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;

  const filteredIndexTopics = useMemo(() => {
    const q = indexFilter.trim().toLowerCase();
    const sorted = [...HELP_TOPICS].sort((a, b) => a.title.localeCompare(b.title));
    if (!q) return sorted;
    return sorted.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [indexFilter]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return HELP_TOPICS;
    return HELP_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const renderTree = (nodes: HelpTreeNode[], depth = 0) =>
    nodes.map((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isExpanded = Boolean(expanded[node.id]);
      const isSelected = Boolean(node.topicId && node.topicId === activeTopicId);

      return (
        <div key={node.id}>
          <button
            type="button"
            className={`win98-help-tree-item${isSelected ? " is-selected" : ""}`}
            style={{ paddingLeft: `${6 + depth * 14}px` }}
            onClick={() => {
              if (hasChildren) {
                setExpanded((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
              }
              if (node.topicId) {
                navigateToTopic(node.topicId);
              }
            }}
          >
            <span className="win98-help-tree-icon">
              {hasChildren ? (
                isExpanded ? <BookOpenIcon /> : <BookClosedIcon />
              ) : (
                <TopicPageIcon />
              )}
            </span>
            <span className="win98-help-tree-label">{node.label}</span>
          </button>
          {hasChildren && isExpanded && (
            <div>{renderTree(node.children!, depth + 1)}</div>
          )}
        </div>
      );
    });

  return (
    <div className="win98-help-shell">
      {/* Classic Windows 98 HTML Help Toolbar */}
      <div className="win98-help-toolbar">
        <button
          type="button"
          className="win98-help-toolbtn"
          onClick={() => setIsSidebarHidden((h) => !h)}
        >
          <ToolbarHideIcon hidden={isSidebarHidden} />
          <span>{isSidebarHidden ? "Show" : "Hide"}</span>
        </button>
        <button
          type="button"
          className="win98-help-toolbtn"
          disabled={!canGoBack}
          onClick={() => setHistoryIndex((i) => Math.max(0, i - 1))}
        >
          <ToolbarBackIcon />
          <span>Back</span>
        </button>
        <button
          type="button"
          className="win98-help-toolbtn"
          disabled={!canGoForward}
          onClick={() =>
            setHistoryIndex((i) => Math.min(history.length - 1, i + 1))
          }
        >
          <ToolbarForwardIcon />
          <span>Forward</span>
        </button>
        <button
          type="button"
          className="win98-help-toolbtn"
          onClick={() => navigateToTopic("about")}
        >
          <ToolbarOptionsIcon />
          <span>Options</span>
        </button>
        <a
          href="/admin"
          className="win98-help-toolbtn"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <ToolbarWebHelpIcon />
          <span>Web Help</span>
        </a>
      </div>

      {/* Split Pane: Navigation Tabs + Topic Viewer */}
      <div className="win98-help-split">
        {!isSidebarHidden && (
          <aside className="win98-help-sidebar">
            <menu role="tablist" className="win98-help-tabs">
              <li role="tab" aria-selected={activeTab === "contents"}>
                <a
                  href="#contents"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("contents");
                  }}
                >
                  Contents
                </a>
              </li>
              <li role="tab" aria-selected={activeTab === "index"}>
                <a
                  href="#index"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("index");
                  }}
                >
                  Index
                </a>
              </li>
              <li role="tab" aria-selected={activeTab === "search"}>
                <a
                  href="#search"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("search");
                  }}
                >
                  Search
                </a>
              </li>
            </menu>

            <div className="win98-help-tabpanel">
              {activeTab === "contents" && (
                <div className="win98-help-tree">{renderTree(HELP_TREE)}</div>
              )}

              {activeTab === "index" && (
                <div className="win98-help-search-pane">
                  <label htmlFor="win98-help-index-input">
                    Type in the keyword to find:
                  </label>
                  <input
                    id="win98-help-index-input"
                    type="text"
                    value={indexFilter}
                    onChange={(e) => setIndexFilter(e.target.value)}
                  />
                  <div className="win98-help-list">
                    {filteredIndexTopics.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        className={`win98-help-tree-item${
                          topic.id === activeTopicId ? " is-selected" : ""
                        }`}
                        onClick={() => navigateToTopic(topic.id)}
                      >
                        <span className="win98-help-tree-label">
                          {topic.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "search" && (
                <form
                  className="win98-help-search-pane"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSearchQuery(searchInput);
                  }}
                >
                  <label htmlFor="win98-help-search-input">
                    Type in the word(s) to search for:
                  </label>
                  <input
                    id="win98-help-search-input"
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                  <button type="submit" style={{ alignSelf: "flex-start" }}>
                    List Topics
                  </button>
                  <div className="win98-help-list">
                    {searchResults.length === 0 ? (
                      <div style={{ padding: 6, color: "#555" }}>
                        No topics found.
                      </div>
                    ) : (
                      searchResults.map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          className={`win98-help-tree-item${
                            topic.id === activeTopicId ? " is-selected" : ""
                          }`}
                          onClick={() => navigateToTopic(topic.id)}
                        >
                          <span className="win98-help-tree-icon">
                            <TopicPageIcon />
                          </span>
                          <span className="win98-help-tree-label">
                            {topic.title}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </form>
              )}
            </div>
          </aside>
        )}

        <section className="win98-help-viewer">
          {activeTopic.body}
        </section>
      </div>
    </div>
  );
}
