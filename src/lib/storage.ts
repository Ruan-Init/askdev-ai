import type { Conversation } from "./types";

const STORAGE_KEY = "askdev-ai:conversations:v1";

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is Conversation =>
        typeof c === "object" &&
        c !== null &&
        typeof (c as Conversation).id === "string" &&
        Array.isArray((c as Conversation).messages),
    );
  } catch {
    return [];
  }
}

export function saveConversations(list: Conversation[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Storage full or unavailable (private mode): chat still works in memory.
  }
}

export function titleFromMessage(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= 42) return clean || "New chat";
  return `${clean.slice(0, 42)}…`;
}

/**
 * Tiny external store so the UI can read conversations with
 * `useSyncExternalStore`: the server snapshot is a stable empty list
 * (no hydration mismatch), the client snapshot reads localStorage, and
 * every write persists + notifies subscribers (including other tabs).
 */
let cache: Conversation[] | null = null;
const EMPTY: Conversation[] = [];
const listeners = new Set<() => void>();

export function getConversationsSnapshot(): Conversation[] {
  if (cache === null) cache = loadConversations();
  return cache;
}

export function getConversationsServerSnapshot(): Conversation[] {
  return EMPTY;
}

export function setConversationsSnapshot(list: Conversation[]): void {
  cache = list;
  saveConversations(list);
  listeners.forEach((notify) => notify());
}

export function subscribeConversations(notify: () => void): () => void {
  listeners.add(notify);
  if (typeof window !== "undefined") {
    const onStorage = () => {
      cache = loadConversations();
      notify();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(notify);
  };
}
