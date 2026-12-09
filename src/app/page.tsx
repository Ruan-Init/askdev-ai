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
    <div className="relative flex h-dvh w-full overflow-hidden bg-abyss font-sans text-ink">
      <div aria-hidden className="aurora pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full w-full overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={active?.id ?? null}
        onSelect={setSelectedId}
        onNew={handleNew}
        onDelete={handleDelete}
      />

      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-edge bg-panel/60 px-4 py-3 backdrop-blur-md sm:px-6">
          <h1 className="truncate font-display text-sm font-semibold tracking-wide text-ink">
            {active?.title ?? "AskDev AI"}
          </h1>
          {mode === "demo" ? (
            <span
              title="Answers are generated locally from a built-in demo script — no API key is used."
              className="flex shrink-0 items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200"
            >
              <span aria-hidden className="dot-pulse-amber h-1.5 w-1.5 rounded-full bg-amber-400" />
              Demo mode · mock answers
            </span>
          ) : mode === "openai" ? (
            <span className="flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
              <span aria-hidden className="dot-pulse-green h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live · OpenAI connected
            </span>
          ) : null}
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
            {!active || active.messages.length === 0 ? (
              <div className="rise-in relative flex flex-col items-center pt-10 pb-4 text-center">
                <div aria-hidden className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-56" />
                <span className="bg-brand-gradient relative flex h-16 w-16 items-center justify-center rounded-2xl font-display text-3xl font-bold text-white shadow-[0_0_36px_rgb(124_58_237/0.55)] ring-1 ring-white/20">
                  ?
                </span>
                <h2 className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Ask me about <span className="text-gradient">code.</span>
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
                  I explain React, TypeScript, Next.js and more — with examples.
                  Pick a suggestion below or type your own question.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void handleSend(s)}
                      disabled={isStreaming}
                      className="rounded-xl border border-edge bg-raised/80 px-3.5 py-2 text-sm text-ink shadow-sm transition hover:-translate-y-0.5 hover:border-accent/60 hover:bg-hover hover:text-white hover:shadow-[0_8px_24px_rgb(124_58_237/0.25)] disabled:opacity-50"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {mode === "demo" ? (
                  <p className="mt-7 max-w-md rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200/90">
                    You are using <strong>demo mode</strong>: answers come from a small
                    built-in script, so no API key is needed. To get real AI answers,
                    set <code className="font-mono text-amber-100">OPENAI_API_KEY</code> — see the README.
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
    </div>
  );
}
