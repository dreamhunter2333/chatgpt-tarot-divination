# AI Divination Frontend

React 19 + TypeScript + Vite 8 + Tailwind CSS v4 frontend for **灵枢占卜 (AI Divination)**.

## Tech Stack

- **Framework**: React 19, React Router v7, Zustand (persisted state)
- **Styling & UI**: Tailwind CSS v4, Radix UI primitives, Lucide Icons, Sonner
- **Divination & Rendering**:
  - `markdown-it` with block-level memoized streaming (`src/components/StreamingMarkdown.tsx`)
  - `lunar-javascript` for Chinese almanac & BaZi Four Pillars
  - `iztro` for Ziwei Doushu 12-palace interactive chart (`src/components/ZiweiChart.tsx`)
  - `qrcode` + HTML5 Canvas 2D for full-screen share card generation (`src/lib/shareCard.ts`)

## Development

```sh
pnpm install

# Start Vite dev server (proxies /api and /health to http://127.0.0.1:8000)
VITE_API_BASE="" pnpm dev
```

## Build & Lint

```sh
# Type-check and build production bundle (route-level code splitting + vendor chunks)
pnpm build

# Build for Tauri desktop app
pnpm build:tauri

# Run ESLint with zero-warning policy
pnpm lint
```

## Directory Structure

- `src/layouts/MainLayout.tsx`: Responsive shell (desktop sidebar + mobile bottom tab bar & divination switcher)
- `src/components/DivinationWorkspace.tsx`: Shared split workspace & inline mobile streaming view
- `src/components/StreamingMarkdown.tsx`: Incremental block-level Markdown renderer
- `src/components/DateTimeFields.tsx`: Theme-aware date/time selector
- `src/components/ShareImageDialog.tsx`: Full-screen share card preview with site QR code
- `src/pages/divination/`: Tarot, Ziwei Doushu, Birthday (BaZi), New Name, Name, Dream, Plum Flower, Fate
- `src/hooks/useDivination.ts`: SSE streaming hook with `AbortController` and `requestAnimationFrame` batching
