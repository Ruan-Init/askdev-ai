# AskDev AI

An **AI chat interface for developers** — ask questions about React, TypeScript, Next.js and more, and get answers streamed token by token, rendered as Markdown.

> **Demo mode:** this project works **without any API key**. By default, answers come from a small built-in script of curated developer topics (`src/lib/mock.ts`) and are clearly labeled **"Demo mode · mock answers"** in the UI. Set `OPENAI_API_KEY` (see below) to switch to real OpenAI answers.

Built by [Ruan Carlos Espindola da Silva](https://github.com/Ruan-Init) as a portfolio project.

## Features

- **Streaming chat** — answers appear token by token, with a blinking cursor and a Stop button.
- **Conversation history** — create, switch and delete chats; everything is saved in `localStorage` (no account, no database).
- **Markdown answers** — bold, italic, inline code, fenced code blocks, lists, headings and blockquotes, rendered with a dependency-free parser (`src/lib/markdown.tsx`).
- **Clickable suggestions** — preset questions on the empty state to try the chat in one click.
- **Optional OpenAI support** — when `OPENAI_API_KEY` is set, the same endpoint streams real answers from `gpt-4o-mini` and the badge switches to "Live · OpenAI connected". If the OpenAI request fails, the app falls back to demo answers so the chat never breaks.

## Stack

- **Next.js 16.5.1** (App Router, Turbopack) + **React 19.3.1**
- **TypeScript** (strict mode)
- **Tailwind CSS v4**
- No UI, Markdown or AI-SDK dependencies — the chat, streaming and Markdown rendering are hand-rolled.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # ESLint
```

## Enable real AI answers (optional)

```bash
cp .env.example .env.local
```

Then set your key in `.env.local`:

```env
OPENAI_API_KEY=sk-your-key-here
```

Restart the dev server. The header badge changes to **"Live · OpenAI connected"**. Never commit `.env.local` — it is git-ignored, and no real key is stored anywhere in this repo.

## Docker

```bash
docker build -t askdev-ai .
docker run -p 3000:3000 askdev-ai
# With OpenAI enabled:
docker run -p 3000:3000 -e OPENAI_API_KEY=sk-your-key-here askdev-ai
```

The image is a multi-stage build on `node:20-alpine` and runs the standalone Next.js server (`output: "standalone"`) as a non-root user.

## Architecture decisions

- **One API route, two modes** — `src/app/api/chat/route.ts` always returns a plain-text stream. Without a key it streams a local mock reply word by word; with a key it proxies OpenAI's SSE stream and re-emits plain-text deltas. The client reads the stream the same way in both modes, so the UI code never branches on the provider.
- **Client-side state, server-side secrets** — conversations live only in `localStorage` (`src/lib/storage.ts`), which keeps the app database-free; the API key never leaves the server (the client only learns the mode via `GET /api/chat` and the `X-AskDev-Mode` header).
- **Zero-dependency Markdown** — a small custom renderer keeps the bundle lean and avoids `dangerouslySetInnerHTML`; it is also streaming-safe, so half-written fences or markers during streaming render gracefully instead of breaking the layout.

## What I would do next

- Add per-message actions (copy, regenerate) and token/character counts.
- Add a settings panel to pick the OpenAI model and temperature.
- Add conversation search and export (Markdown/JSON).
- Add tests for the Markdown renderer and the mock-answer matcher.
