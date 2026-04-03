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
- **AI**: Anthropic Claude (claude-sonnet-4-5) via SSE streaming

## Artifacts

### portfolio-agent (React + Vite, preview: /)
Korean-language Portfolio Optimization Agent web app.
- **Pages**: Single-page app with sidebar step navigation
- **Steps 1-3**: Knowledge base setup (column config, data entry, save)
- **Steps 4-10**: Portfolio generation flow (job posting input, AI analysis, chat, manuscript)
- **AI Features**: SSE streaming for analysis, chat, and manuscript generation
- **State**: Zustand store (`src/hooks/use-portfolio.ts`)
- **Key components**:
  - `src/components/knowledge-base/` — 3-step knowledge base setup
  - `src/components/chat/chat-interface.tsx` — AI chat + analysis + manuscript
  - `src/components/layout/sidebar.tsx` — Step progress sidebar

### api-server (Express 5, preview: /api)
Backend API server with Claude AI integration.
- **Routes**: `artifacts/api-server/src/routes/portfolio.ts`
  - `POST /api/portfolio/analyze` — Analyzes job posting via Claude (SSE stream)
  - `POST /api/portfolio/chat` — Chat with AI agent (SSE stream)
  - `POST /api/portfolio/manuscript` — Generate portfolio manuscript (SSE stream)
- **AI Model**: claude-sonnet-4-5 via @anthropic-ai/sdk
- **Secret**: `ANTHROPIC_API_KEY` (required)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
