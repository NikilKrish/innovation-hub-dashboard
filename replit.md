# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Recharts + TanStack Table + shadcn/ui
- **Data parsing**: xlsx (Excel), PapaParse (CSV)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   │   └── data/           # Excel data files (startup_master_list.xlsx, use_cases.xlsx)
│   └── dashboard/          # React + Vite data visualization dashboard
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers
  - `src/routes/health.ts` — `GET /api/healthz`
  - `src/routes/startups.ts` — `GET /api/startups` (with query filters), `GET /api/startups/meta`
  - `src/routes/use-cases.ts` — `GET /api/use-cases` (with query filters), `GET /api/use-cases/meta`
- `src/lib/excel-parser.ts` — parses Excel data files from `data/` directory using xlsx package
- Data: `data/startup_master_list.xlsx` and `data/use_cases.xlsx` are the source Excel files
- Depends on: `@workspace/db`, `@workspace/api-zod`, `xlsx`

### `artifacts/dashboard` (`@workspace/dashboard`)

React + Vite data visualization dashboard with Tata Motors Digital Ai Labs branding. Displays analytics from two Excel datasets:
1. **Startup Master List** — 133 startups with domains, capabilities, industries, evaluation details
2. **Use Cases** — 77 use cases with domain types, PoC status, business units, impact metrics

Design:
- **Font**: Plus Jakarta Sans Variable (`@fontsource-variable/plus-jakarta-sans`)
- **Branding**: Tata Motors Digital Ai Labs — primary green #008B00, accent #DFEFDE, background #F9FAF9
- **Layout**: Fixed left sidebar (220px) with nav sections + top header bar with search/actions
- **Animations**: Framer Motion — KPI count-up, card entrance, page transitions, sidebar indicator

Features:
- Sidebar-driven navigation (Dashboard / Startups / Use Cases)
- Animated intro splash screen (video on first visit per session)
- KPI cards with animated count-up, bar/pie/donut charts, horizontal bar charts
- Sortable/filterable data tables with pagination
- Filter dropdowns and full-text search
- CSV export per chart
- Dark mode toggle, PDF export, split refresh with auto-refresh
- Loading skeletons

Key components:
- `IntroSplash.tsx` — animated video splash on first session visit
- `Sidebar.tsx` — fixed left nav with logo and nav sections
- `TopHeader.tsx` — top bar with search, refresh, notifications, dark mode, PDF, user avatar
- `KPICard.tsx` — animated metric cards with count-up effect
- `StartupsTab.tsx` / `UseCasesTab.tsx` — data visualization tabs
- `ChartHelpers.tsx` — green-palette chart colors, custom tooltip/legend

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec. Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useGetStartups`, `useGetUseCases`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
