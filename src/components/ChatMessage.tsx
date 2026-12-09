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
      <div className="rise-in flex justify-end">
        <div className="bg-brand-gradient max-w-[80%] rounded-2xl rounded-br-md px-4 py-3 text-white shadow-[0_10px_28px_rgb(124_58_237/0.35)] ring-1 ring-white/15">
          <p className="text-[0.95rem] leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rise-in flex gap-3">
      <span
        aria-hidden
        className="bg-brand-gradient mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-[0.7rem] font-semibold tracking-wide text-white shadow-[0_0_18px_rgb(34_211_238/0.35)] ring-1 ring-white/20"
      >
        AI
      </span>
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-edge bg-panel/90 px-4 py-3 text-ink shadow-[0_8px_24px_rgb(0_0_0/0.35)] backdrop-blur-sm">
        {message.content ? (
          <Markdown text={message.content} />
        ) : (
          <p className="flex items-center gap-1.5 text-sm text-faint italic">
            Thinking
            <span aria-hidden className="flex gap-1">
              <span className="h-1 w-1 animate-bounce rounded-full bg-accent-bright [animation-delay:0ms]" />
              <span className="h-1 w-1 animate-bounce rounded-full bg-accent-bright [animation-delay:150ms]" />
              <span className="h-1 w-1 animate-bounce rounded-full bg-glow [animation-delay:300ms]" />
            </span>
          </p>
        )}
        {isStreaming && message.content ? (
          <span
            aria-hidden
            className="caret-blink mt-1 inline-block h-4 w-2 rounded-[2px] bg-glow align-middle shadow-[0_0_8px_rgb(34_211_238/0.8)]"
          />
        ) : null}
      </div>
    </div>
  );
}
