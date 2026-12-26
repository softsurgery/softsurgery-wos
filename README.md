# softsurgery Web OS

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![Payload CMS](https://img.shields.io/badge/Payload%20CMS-4.0--beta-black?style=flat&logo=payloadcms)](https://payloadcms.com/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![98.css](https://img.shields.io/badge/UI-98.css-008080?style=flat)](https://jdan.github.io/98.css/)

A retro **Windows 98–inspired browser desktop environment** built with **Next.js (App Router)**, **98.css**, **TypeScript**, and **Payload CMS** (backed by PostgreSQL).

softsurgery Web OS ships with a windowed desktop shell, taskbar, Start menu, draggable icons, persistent desktop settings, and built-in apps—including **Web Visualizer** (a multi-URL dashboard and website previewer with a frame-header-stripping proxy) and a 10-applet **Control Panel**.

---

## ✨ Features

### Desktop Environment (`src/desktop/`)
- **Windows 98–Style Window Manager**: Draggable, resizable, minimizable, maximizable, and focus-ordered windows powered by `98.css`.
- **Taskbar, Start Menu & Context Menu**: Launch registered apps, switch between open windows, arrange desktop icons, and access right-click actions.
- **Draggable Desktop Shortcuts**: Reposition icons freely across the desktop with positions persisted to `localStorage` (`softsurgery-web-os:icon-positions`).
- **Central App Registry**: Add new applications declaratively via [`src/desktop/registry.tsx`](./src/desktop/registry.tsx).
- **Persistent Settings**: Desktop preferences (wallpaper, color, pattern, font mode, 24-hour clock, icon shadows, and sound effects) are stored in `localStorage` (`softsurgery-web-os:settings`) and synchronized across tabs.
- **In-Desktop Browser Window**: Open external URLs inside a desktop window with automatic frameability detection and proxy fallback.

### Built-in Applications (`src/apps/`)
- **Web Visualizer (`web-visualizer`)**
  - Organize websites into ordered **Groups** synced to PostgreSQL via Payload CMS.
  - Toggle groups between **Private** (authenticated users) and **Public** (shareable via `/share/[uuid]`).
  - Switch layouts between **Small Grid** (`sm`), **Medium Grid** (`md`), **Large Grid** (`lg`), and **List View** (`list`).
  - **Point to Center** toggle for sites whose primary content sits mid-page.
  - Automatic iframe header inspection (`/api/check-frameable`) with transparent fallback to `/api/proxy` to strip `X-Frame-Options` and `CSP: frame-ancestors`.
  - Website metadata extraction via `/api/metadata` (`<title>`, `<meta name="description">`, generator, and server header).
- **Control Panel (`control-panel`)** — 10 interactive applets:
  - **Display**: Choose from 22 built-in classic wallpapers (tile, center, or stretch), custom colors/swatches, or pattern overlays (`none`, `dots`, `grid`, `diagonal`).
  - **Themes**: One-click presets (Windows 98 Classic, Clouds, Setup, Windows 2000 Pro, Blueprint Grid, Forest Tile).
  - **Date & Time**: Live clock readout and 12/24-hour taskbar clock toggle.
  - **Fonts**: Switch between classic MS Sans Serif, modern sans-serif, and monospace typography.
  - **Sounds**: Toggle retro UI sound effects synthesized via Web Audio (chime, chord, beep).
  - **Folder Options**: Icon label drop-shadow toggle, icon arrangement, and installed app list.
  - **Passwords**: Current session status and links to Sign In / Payload Admin.
  - **Internet**: Quick-launch URL bar and shortcut to Web Visualizer.
  - **Regional**: Browser locale, timezone, date, and number format preview.
  - **System**: Viewport, screen resolution, platform info, and workspace data reset.
- **Help (`help`)**: Built-in documentation window accessible from the desktop shell.

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart TD
    User([User Browser])
    Desktop[Desktop Shell & Window Manager]
    Apps[Registered Apps: Web Visualizer, Control Panel, Help]
    BrowserWin[In-Desktop Browser Window]
    CheckAPI["/api/check-frameable"]
    ProxyAPI["/api/proxy"]
    MetaAPI["/api/metadata"]
    GroupsAPI["/api/groups/sync & /api/groups/share/:uuid"]
    Payload[Payload CMS Backend]
    Postgres[(PostgreSQL Database)]
    TargetWeb[External Web Page]

    User --> Desktop
    Desktop --> Apps
    Desktop --> BrowserWin
    BrowserWin -->|1. Check Headers| CheckAPI
    CheckAPI -->|HEAD / GET| TargetWeb
    CheckAPI -->|Frameable = true| BrowserWin
    BrowserWin -.->|Direct Embed| TargetWeb
    CheckAPI -->|Frameable = false| ProxyAPI
    ProxyAPI -->|Strip Framing Headers & Add CORS| TargetWeb
    ProxyAPI --> BrowserWin
    Apps -->|Fetch Details| MetaAPI
    MetaAPI -->|Extract Meta Tags| TargetWeb
    Apps <-->|Sync & Share Groups| GroupsAPI
    GroupsAPI <--> Payload
    Payload <--> Postgres
```

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Standalone Output) |
| **Backend & CMS** | [Payload CMS 4 beta](https://payloadcms.com/) with `@payloadcms/db-postgres` & Lexical editor |
| **Frontend** | [React 19](https://react.dev/), [TypeScript 6](https://www.typescriptlang.org/) |
| **Retro Desktop UI** | [98.css](https://jdan.github.io/98.css/), custom pixel icons & wallpapers |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/postcss`), `tw-animate-css` |
| **UI Primitives & Icons** | Radix UI, Shadcn, Lucide React, Vaul |
| **State & Data Fetching** | Zustand, TanStack React Query v5, Axios |
| **Linting** | [Oxlint](https://oxc.rs/) |
| **Containerization** | Docker (multi-stage Alpine build), Docker Compose, PostgreSQL 16 |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `>=24.22.1` (see `engines` in [`package.json`](./package.json))
- **pnpm** `10.34.9` (via Corepack or standalone)
- **PostgreSQL** (v14+ recommended) or Docker

### Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/softsurgery/softsurgery-wos.git
   cd softsurgery-wos
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   PAYLOAD_SECRET=your-secure-random-secret-key-at-least-32-chars
   POSTGRES_URL=postgres://postgres:postgres@127.0.0.1:5432/web_visualizer
   DATABASE_URI=postgres://postgres:postgres@127.0.0.1:5432/web_visualizer
   ```

4. **Start the development server**:
   ```bash
   pnpm dev
   ```

5. **Open in your browser**:
   - **Desktop OS**: [http://localhost:3000](http://localhost:3000)
   - **Payload Admin**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 📜 Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Starts the Next.js development server. |
| `pnpm build` | Runs `payload build` to produce the production build (standalone output). |
| `pnpm start` | Starts the production Next.js server. |
| `pnpm lint` | Runs [Oxlint](https://oxc.rs/) across the repository. |
| `pnpm payload` | Runs the Payload CMS CLI. |

---

## 🐳 Docker & CI/CD

### Docker Compose (App + PostgreSQL 16)

```bash
# Build and start in the background
docker compose up -d --build

# Follow app logs
docker compose logs -f app

# Stop and remove containers
docker compose down
```

### Standalone Docker Image

```bash
docker build -t softsurgery-web-os:latest .

docker run -d \
  -p 3000:3000 \
  --name softsurgery-web-os \
  -e PAYLOAD_SECRET="your-secure-payload-secret" \
  -e DATABASE_URI="postgres://postgres:postgres@host.docker.internal:5432/web_visualizer" \
  softsurgery-web-os:latest
```

> **Note:** [`docker-compose.yml`](./docker-compose.yml) currently uses container names `web-visualizer-app` / `web-visualizer-postgres` and database name `web_visualizer`.

### GitHub Actions

The workflow at [`.github/workflows/docker-publish.yml`](./.github/workflows/docker-publish.yml) builds multi-architecture (`linux/amd64`, `linux/arm64`) images using QEMU and Docker Buildx:
- Pushes to `main`, `develop`, and `v*.*.*` tags publish to Docker Hub.
- Pull requests to `main` perform a build-only dry run.
- Manual `workflow_dispatch` supports a custom `tag` input.

Required repository secrets:
- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`
- `DOCKERHUB_REPO` *(optional; defaults to `<DOCKERHUB_USERNAME>/web-visualizer`)*

---

## 📡 API Reference

| Endpoint | Method(s) | Description |
|---|---|---|
| `/api/check-frameable?url=<target>` | `GET` | Checks `X-Frame-Options` and `Content-Security-Policy: frame-ancestors` via `HEAD` (falling back to `GET` on `405`). Returns `{ "frameable": boolean }`. |
| `/api/proxy?url=<target>` | `GET`, `POST`, `PUT`, `DELETE` | Proxies the target URL while stripping `x-frame-options`, `content-security-policy`, `content-security-policy-report-only`, and `strict-transport-security`, and setting permissive CORS headers. |
| `/api/metadata?url=<target>` | `GET` | Fetches the target page HTML and extracts `title`, `description`, `generator`, and `server` header. |
| `/api/groups/sync` | `POST` | Authenticated endpoint that syncs an array of groups (matching by `uuid`, `id`, or `name`), updates ordering, creates new groups, and deletes removed groups for the signed-in user. |
| `/api/groups/share/[uuid]` | `GET` | Returns a group by `uuid`, URL-decoded `name`, or numeric `id`. Public groups are accessible without auth; private groups require ownership. Returns `404` otherwise. |
| `/api/[...slug]` | `*` | Auto-generated Payload CMS REST API routes. |

---

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|---|:---:|---|---|
| `PAYLOAD_SECRET` | **Yes** (prod) | Dev fallback in `payload.config.ts` | Secret used by Payload CMS for signing auth tokens and encryption. |
| `DATABASE_URI` | **Yes** (prod) | Fallback to `POSTGRES_URL` / localhost | PostgreSQL connection URI. |
| `POSTGRES_URL` | No | Fallback in `payload.config.ts` | Alternative PostgreSQL connection URI variable. |
| `PORT` | No | `3000` | Server listening port. |
| `HOSTNAME` | No | `0.0.0.0` (in Docker) | Bind address for the production server. |
| `NODE_ENV` | No | `development` | Runtime environment (`development` or `production`). |
| `NEXT_TELEMETRY_DISABLED` | No | `1` (in Docker) | Disables Next.js telemetry. |

---

## 📁 Directory Structure

```text
softsurgery-web-os/
├── .github/workflows/
│   └── docker-publish.yml          # Multi-arch Docker Hub CI/CD workflow
├── public/
│   ├── icons/                      # Pixelated 16px & 32px desktop/app icons
│   ├── wallpapers/                 # 22 classic retro desktop wallpapers
│   ├── favicon.ico
│   └── logo.png
├── src/
│   ├── api/                        # Client API wrappers & TanStack Query helpers
│   ├── app/
│   │   ├── (desktop)/              # Desktop OS routes
│   │   │   ├── desktop/page.tsx
│   │   │   ├── share/[uuid]/page.tsx
│   │   │   ├── desktop.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── (payload)/              # Payload CMS admin (/admin) & REST API
│   │   └── api/                    # Custom Next.js route handlers
│   │       ├── check-frameable/
│   │       ├── groups/
│   │       │   ├── share/[uuid]/
│   │       │   └── sync/
│   │       ├── metadata/
│   │       └── proxy/
│   ├── apps/                       # Built-in desktop applications
│   │   ├── control-panel/          # 10-applet Control Panel app
│   │   └── web-visualizer/         # Multi-URL group visualizer & sharing app
│   ├── components/
│   │   └── payload/                # Custom Payload logo, theme bridge & redirect
│   ├── desktop/                    # Window manager, shell, registry & settings
│   │   ├── components/             # Win98Window, BrowserWindow, Help, ContextMenu, Icons
│   │   ├── DesktopShell.tsx
│   │   ├── registry.tsx            # Central desktop app registry
│   │   ├── settings.ts             # Wallpapers, themes & localStorage persistence
│   │   └── types.ts
│   ├── lib/                        # Auth routing and Payload auth helpers
│   ├── payload/collections/        # Payload schemas (Users, Groups)
│   ├── middleware.ts
│   ├── payload.css
│   └── types.ts
├── Dockerfile                      # Multi-stage Alpine standalone build
├── docker-compose.yml              # App + PostgreSQL 16 compose stack
├── next.config.mjs                 # Next.js config with Payload wrapper
├── payload.config.ts               # Payload CMS configuration
└── package.json
```

---

## 🧩 Adding a New Desktop App

1. Create your app under `src/apps/<app-id>/`.
2. Register it in `DESKTOP_APPS` inside [`src/desktop/registry.tsx`](./src/desktop/registry.tsx) with an `id`, `label`, `renderIcon`, `defaultSize`, optional `getStatusFields` / `showInStartMenu`, and a `render(context)` function.
3. The app automatically appears on the desktop and in the Start menu (unless `showInStartMenu: false`).

---

## 📄 License

This project is private and intended for internal use.
