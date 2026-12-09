import { useEffect, useRef, useState } from "react";

interface ChatInputProps {
  onSend: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
}

export function ChatInput({ onSend, onStop, isStreaming }: ChatInputProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // Auto-grow the textarea up to ~160px, then scroll inside it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text || isStreaming) return;
    onSend(text);
    setValue("");
    ref.current?.focus();
  }

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-4">
      <div className="flex items-end gap-2 rounded-2xl border border-edge bg-raised/90 p-2 shadow-[0_12px_32px_rgb(0_0_0/0.45)] backdrop-blur-md transition focus-within:border-accent/60 focus-within:shadow-[0_0_0_3px_rgb(139_92_246/0.25),0_12px_32px_rgb(0_0_0/0.45)]">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Ask about React, TypeScript, Next.js…"
          aria-label="Message AskDev AI"
          className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-[0.95rem] text-ink outline-none placeholder:text-faint"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            className="shrink-0 rounded-xl border border-edge bg-panel px-4 py-2.5 text-sm font-medium text-ink transition hover:border-rose-400/50 hover:bg-rose-500/10 hover:text-rose-200"
          >
            Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!value.trim()}
            aria-label="Send message"
            className="bg-brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg text-white shadow-[0_6px_18px_rgb(124_58_237/0.45)] ring-1 ring-white/20 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            ↑
          </button>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-faint">
        Enter to send · Shift + Enter for a new line · AskDev AI can make mistakes.
      </p>
    </div>
  );
}
