/**
 * Demo-mode answers.
 *
 * When OPENAI_API_KEY is not set, the app runs fully offline and answers
 * come from this file. The replies are intentionally short, useful and
 * written in Markdown so the UI can show off bold text, inline code,
 * lists and fenced code blocks.
 */

interface Topic {
  keywords: string[];
  reply: string;
}

const TOPICS: Topic[] = [
  {
    keywords: ["hello", "hi", "hey", "olá", "oi"],
    reply: `Hello! I'm **AskDev AI**, a demo assistant for developers.

I can explain programming concepts with short examples. Try asking me about:

- **React hooks** and \`useEffect\`
- **TypeScript generics**
- **Next.js Server Components**
- **Tailwind CSS** layout tricks

> This is **demo mode**: every answer is generated locally, no API key needed.`,
  },
  {
    keywords: ["hook", "usestate", "usestate"],
    reply: `## React hooks

Hooks let you use **state** and **lifecycle features** in function components.

The most common ones are:

- \`useState\` — local component state
- \`useEffect\` — side effects (fetching, subscriptions, timers)
- \`useMemo\` / \`useCallback\` — memoization

\`\`\`tsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>
    Clicked {count} times
  </button>;
}
\`\`\`

**Rule of thumb:** only call hooks at the top level of your component — never inside loops or conditions.`,
  },
  {
    keywords: ["useeffect", "effect", "side effect"],
    reply: `## useEffect, explained

\`useEffect\` runs **after** the component renders. Use it for work that touches the outside world:

- Fetching data from an API
- Subscribing to events
- Starting timers

\`\`\`tsx
useEffect(() => {
  const id = setInterval(() => setNow(new Date()), 1000);
  return () => clearInterval(id); // cleanup runs on unmount
}, []); // empty deps = run once
\`\`\`

The **dependency array** controls when the effect re-runs. Forget a dependency and you get stale data; add too many and it runs in a loop.`,
  },
  {
    keywords: ["generic", "typescript", " type"],
    reply: `## TypeScript generics

Generics let you write **reusable, type-safe** code without repeating yourself.

\`\`\`ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);      // T is number
const s = first(["a", "b"]);     // T is string
\`\`\`

Why use them:

- One function works for **many types**
- The compiler still catches mistakes
- No need for \`any\`

Generics show up everywhere in real code — **React** (\`useState<string>\`), **Next.js** (\`Promise<Props>\`) and **fetch wrappers**.`,
  },
  {
    keywords: ["server component", "rsc", "next.js", "nextjs", "app router"],
    reply: `## React Server Components (Next.js)

In the **App Router**, components are **Server Components by default**. They run on the server and never ship their code to the browser.

- Fetch data directly with \`async/await\` — no \`useEffect\` needed
- Keep secrets (API keys, DB access) on the server
- Add \`"use client"\` at the top of a file only when you need **interactivity** (state, events, browser APIs)

\`\`\`tsx
// Server Component: data fetching, no JS sent to the client
export default async function Page() {
  const posts = await db.post.findMany();
  return <PostList posts={posts} />;
}
\`\`\`

**Mental model:** server for data, client for interaction.`,
  },
  {
    keywords: ["center", "tailwind", "css", "flex", "grid"],
    reply: `## Centering a div with Tailwind CSS

The classic joke has a one-line answer with **Flexbox**:

\`\`\`html
<div class="flex min-h-screen items-center justify-center">
  <div>I'm centered!</div>
</div>
\`\`\`

- \`flex\` — turns the parent into a flex container
- \`items-center\` — centers **vertically**
- \`justify-center\` — centers **horizontally**

Or with grid, even shorter:

\`\`\`html
<div class="grid min-h-screen place-items-center">
  <div>I'm centered!</div>
</div>
\`\`\`

**Tip:** \`min-h-screen\` matters — without height on the parent, vertical centering has nothing to center against.`,
  },
  {
    keywords: ["fetch", "api", "async", "await", "promise"],
    reply: `## Fetching data in Next.js

In a **Server Component**, just \`await\` the fetch — no loading state needed for the first paint:

\`\`\`tsx
export default async function Page() {
  const res = await fetch("https://api.example.com/posts", {
    next: { revalidate: 60 }, // cache for 60 seconds
  });
  const posts = await res.json();
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
\`\`\`

In a **Client Component**, use \`useEffect\` + \`useState\`, or a library like **SWR** / **TanStack Query** for caching and retries.

**Rule of thumb:** fetch on the server when you can, on the client only when the data depends on user interaction.`,
  },
  {
    keywords: ["javascript", "closure", "var", "let", "const"],
    reply: `## JavaScript closures

A **closure** is a function that remembers the variables from the scope where it was created — even after that scope has finished running.

\`\`\`js
function makeCounter() {
  let count = 0; // "closed over" by the returned function
  return () => ++count;
}

const counter = makeCounter();
counter(); // 1
counter(); // 2
\`\`\`

Closures power:

- **Private state** without classes
- Event handlers and callbacks
- React hooks like \`useState\`

If you've ever wondered why a variable "survives" inside a callback — that's a closure.`,
  },
  {
    keywords: ["debug", "error", "bug", "not working", "fix"],
    reply: `## Debugging checklist

When something breaks, work through this list **in order**:

1. **Read the error message** — the first line usually names the file and line
2. **Check the console** — browser DevTools (\`F12\`) shows runtime errors
3. **Isolate it** — comment out code until the error disappears
4. **Check the types** — run \`npx tsc --noEmit\` for TypeScript errors
5. **Rubber-duck it** — explain the code out loud, line by line

**Pro tip:** \`console.log\` is fine, but a **debugger breakpoint** shows you the whole state at once — values, scope and call stack.`,
  },
];

const FALLBACK = `That's a great question — and honestly, a bit outside my **demo** knowledge base.

In **demo mode** I only answer a curated set of developer topics, like:

- **React hooks** and \`useEffect\`
- **TypeScript generics**
- **Next.js Server Components**
- **Tailwind CSS** centering
- **JavaScript closures**
- Debugging checklists

Try one of those, or set \`OPENAI_API_KEY\` (see the README) to get real AI answers on any topic.`;

export function getMockReply(prompt: string): string {
  const text = prompt.toLowerCase();
  for (const topic of TOPICS) {
    if (topic.keywords.some((kw) => text.includes(kw))) {
      return topic.reply;
    }
  }
  return FALLBACK;
}
