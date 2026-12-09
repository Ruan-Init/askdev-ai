import type { ChatMessage } from "@/lib/types";
import { Markdown } from "@/lib/markdown";

export function ChatMessageView({
  message,
  isStreaming,
}: {
  message: ChatMessage;
  isStreaming: boolean;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-violet-600 px-4 py-3 text-white">
          <p className="text-[0.95rem] leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <span
        aria-hidden
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white"
      >
        AI
      </span>
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-zinc-200 bg-white px-4 py-3 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
        {message.content ? (
          <Markdown text={message.content} />
        ) : (
          <p className="text-sm text-zinc-400 italic dark:text-zinc-500">Thinking…</p>
        )}
        {isStreaming && message.content ? (
          <span
            aria-hidden
            className="mt-1 inline-block h-4 w-2 animate-pulse rounded-sm bg-violet-500 align-middle"
          />
        ) : null}
      </div>
    </div>
  );
}
