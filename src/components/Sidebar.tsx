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
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-2.5 px-4 pt-5 pb-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-lg font-bold text-white">
          ?
        </span>
        <div>
          <p className="text-base leading-tight font-bold text-zinc-900 dark:text-zinc-50">
            AskDev AI
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Dev chat assistant</p>
        </div>
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onNew}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          + New chat
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Conversations">
        {conversations.length === 0 ? (
          <p className="px-2 pt-2 text-sm text-zinc-500 dark:text-zinc-400">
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
                        ? "bg-violet-100 font-medium text-violet-900 dark:bg-violet-950 dark:text-violet-100"
                        : "text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-1.5 py-0.5 text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:bg-zinc-300 hover:text-zinc-800 focus:opacity-100 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-zinc-200 px-4 py-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <p>
          Built by{" "}
          <a
            className="font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-2 hover:text-violet-600 dark:text-zinc-200 dark:hover:text-violet-400"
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
