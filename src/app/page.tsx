"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { AiMode, ChatMessage, Conversation } from "@/lib/types";
import {
  generateId,
  getConversationsServerSnapshot,
  getConversationsSnapshot,
  setConversationsSnapshot,
  subscribeConversations,
  titleFromMessage,
} from "@/lib/storage";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessageView } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";

const SUGGESTIONS = [
  "How do React hooks work?",
  "Explain TypeScript generics with an example",
  "What are React Server Components?",
  "How do I center a div with Tailwind CSS?",
  "What is a JavaScript closure?",
  "Give me a debugging checklist",
];

function createConversation(firstMessage?: string): Conversation {
  const now = Date.now();
  return {
    id: generateId(),
    title: firstMessage ? titleFromMessage(firstMessage) : "New chat",
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

function createChatMessage(role: "user" | "assistant", content: string): ChatMessage {
  return { id: generateId(), role, content, createdAt: Date.now() };
}

function updateConversation(id: string, updater: (conv: Conversation) => Conversation): void {
  setConversationsSnapshot(
    getConversationsSnapshot().map((c) => (c.id === id ? updater(c) : c)),
  );
}

export default function Home() {
  // Conversations live in an external store backed by localStorage.
  const conversations = useSyncExternalStore(
    subscribeConversations,
    getConversationsSnapshot,
    getConversationsServerSnapshot,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [mode, setMode] = useState<AiMode | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // The selected conversation, falling back to the most recent one.
  const active = conversations.find((c) => c.id === selectedId) ?? conversations[0] ?? null;

  // Ask the server which answer mode is active (the key itself stays server-side).
  useEffect(() => {
    fetch("/api/chat")
      .then((res) => res.json())
      .then((data: unknown) => {
        if (typeof data === "object" && data !== null && (data as { mode?: string }).mode === "openai") {
          setMode("openai");
        } else {
          setMode("demo");
        }
      })
      .catch(() => setMode("demo"));
  }, []);

  // Keep the latest message in view while streaming.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.messages, isStreaming]);

  function handleNew(): void {
    const conv = createConversation();
    setConversationsSnapshot([conv, ...getConversationsSnapshot()]);
    setSelectedId(conv.id);
  }

  function handleDelete(id: string): void {
    setConversationsSnapshot(getConversationsSnapshot().filter((c) => c.id !== id));
    if (id === active?.id) setSelectedId(null);
  }

  function handleStop(): void {
    abortRef.current?.abort();
  }

  async function handleSend(text: string): Promise<void> {
    // Make sure there is an active conversation to write into.
    let targetId = active?.id;
    if (!targetId) {
      const conv = createConversation(text);
      setConversationsSnapshot([conv, ...getConversationsSnapshot()]);
      setSelectedId(conv.id);
      targetId = conv.id;
    }

    const userMessage = createChatMessage("user", text);
    const assistantMessage = createChatMessage("assistant", "");

    updateConversation(targetId, (conv) => ({
      ...conv,
      title: conv.messages.length === 0 ? titleFromMessage(text) : conv.title,
      updatedAt: Date.now(),
      messages: [...conv.messages, userMessage, assistantMessage],
    }));

    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const history = (active?.messages ?? []).concat(userMessage);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        throw new Error(`Chat request failed (${res.status}).`);
      }
      const headerMode = res.headers.get("X-AskDev-Mode");
      if (headerMode === "openai" || headerMode === "demo") setMode(headerMode);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      while (!done) {
        const { done: chunkDone, value } = await reader.read();
        done = chunkDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          if (chunk) {
            updateConversation(targetId, (conv) => ({
              ...conv,
              updatedAt: Date.now(),
              messages: conv.messages.map((m) =>
                m.id === assistantMessage.id ? { ...m, content: m.content + chunk } : m,
              ),
            }));
          }
        }
      }
    } catch (err) {
      // Aborting is intentional (Stop button) — keep whatever streamed so far.
      if (err instanceof DOMException && err.name === "AbortError") {
        updateConversation(targetId, (conv) => ({
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === assistantMessage.id && m.content === ""
              ? { ...m, content: "_Stopped._" }
              : m,
          ),
        }));
      } else {
        updateConversation(targetId, (conv) => ({
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === assistantMessage.id
              ? {
                  ...m,
                  content:
                    m.content ||
                    "Sorry — something went wrong while generating the answer. Please try again.",
                }
              : m,
          ),
        }));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Sidebar
        conversations={conversations}
        activeId={active?.id ?? null}
        onSelect={setSelectedId}
        onNew={handleNew}
        onDelete={handleDelete}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h1 className="truncate text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            {active?.title ?? "AskDev AI"}
          </h1>
          {mode === "demo" ? (
            <span
              title="Answers are generated locally from a built-in demo script — no API key is used."
              className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-200"
            >
              Demo mode · mock answers
            </span>
          ) : mode === "openai" ? (
            <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
              Live · OpenAI connected
            </span>
          ) : null}
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
            {!active || active.messages.length === 0 ? (
              <div className="flex flex-col items-center pt-10 pb-4 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-2xl font-bold text-white">
                  ?
                </span>
                <h2 className="mt-4 text-2xl font-bold">Ask me about code.</h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  I explain React, TypeScript, Next.js and more — with examples.
                  Pick a suggestion below or type your own question.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void handleSend(s)}
                      disabled={isStreaming}
                      className="rounded-full border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-700 transition hover:border-violet-400 hover:text-violet-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-violet-500 dark:hover:text-violet-300"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {mode === "demo" ? (
                  <p className="mt-6 max-w-md rounded-lg bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                    You are using <strong>demo mode</strong>: answers come from a small
                    built-in script, so no API key is needed. To get real AI answers,
                    set <code className="font-mono">OPENAI_API_KEY</code> — see the README.
                  </p>
                ) : null}
              </div>
            ) : (
              active.messages.map((m) => (
                <ChatMessageView
                  key={m.id}
                  message={m}
                  isStreaming={
                    isStreaming && m.role === "assistant" && m.id === active.messages[active.messages.length - 1]?.id
                  }
                />
              ))
            )}
          </div>
        </div>

        <ChatInput onSend={(text) => void handleSend(text)} onStop={handleStop} isStreaming={isStreaming} />
      </main>
    </div>
  );
}
