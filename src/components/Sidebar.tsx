import type { Conversation } from "@/lib/types";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export function Sidebar({ conversations, activeId, onSelect, onNew, onDelete }: SidebarProps) {
  return (
    <aside className="relative z-10 flex h-full w-72 shrink-0 flex-col border-r border-edge bg-panel/70 backdrop-blur-md">
      <div className="flex items-center gap-2.5 px-4 pt-5 pb-4">
        <span className="bg-brand-gradient flex h-9 w-9 items-center justify-center rounded-lg font-display text-lg font-bold text-white shadow-[0_0_20px_rgb(124_58_237/0.5)] ring-1 ring-white/20">
          ?
        </span>
        <div>
          <p className="font-display text-base leading-tight font-bold tracking-tight text-ink">
            AskDev AI
          </p>
          <p className="text-xs text-mist">Dev chat assistant</p>
        </div>
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onNew}
          className="bg-brand-gradient w-full rounded-xl px-3 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgb(124_58_237/0.35)] ring-1 ring-white/15 transition hover:brightness-110 active:scale-[0.98]"
        >
          + New chat
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Conversations">
        {conversations.length === 0 ? (
          <p className="px-2 pt-2 text-sm text-mist">
            No conversations yet. Start a new chat!
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const active = conv.id === activeId;
              return (
                <li key={conv.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(conv.id)}
                    title={conv.title}
                    className={`w-full truncate rounded-lg px-3 py-2 pr-9 text-left text-sm transition ${
                      active
                        ? "border border-accent/30 bg-accent/15 font-medium text-white shadow-[inset_2px_0_0_0_#8b5cf6]"
                        : "border border-transparent text-mist hover:bg-white/5 hover:text-ink"
                    }`}
                  >
                    {conv.title}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(conv.id);
                    }}
                    title="Delete conversation"
                    aria-label={`Delete conversation "${conv.title}"`}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-1.5 py-0.5 text-faint opacity-0 transition group-hover:opacity-100 hover:bg-white/10 hover:text-ink focus:opacity-100"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-edge px-4 py-3 text-xs leading-relaxed text-mist">
        <p>
          Built by{" "}
          <a
            className="font-medium text-ink underline decoration-accent/50 underline-offset-2 hover:text-accent-bright"
            href="https://github.com/Ruan-Init"
            target="_blank"
            rel="noreferrer"
          >
            Ruan Espindola
          </a>{" "}
          · Front-End Developer
        </p>
        <p className="mt-1">Chats are stored only in your browser (localStorage).</p>
      </div>
    </aside>
  );
}
