import { MoreHorizontal, Users } from "lucide-react";
import type { ChatSummary } from "../../types/chat.types";

type ChatHeaderProps = { chat: ChatSummary; onlineCount: number };

export default function ChatHeader({ chat, onlineCount }: ChatHeaderProps) {
    return (
        <header className="conversation-header flex min-h-[82px] shrink-0 items-center justify-between gap-3 px-7 py-4">
            <div className="flex min-w-0 items-center gap-4">
                <div className="chat-avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold">
                    {chat.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                    <h2 className="break-words text-sm font-semibold tracking-wide text-[var(--color-foreground)]">
                        {chat.name}
                    </h2>
                    <div className="mt-1.5 flex items-center gap-2">
                        <span
                            className={`h-2 w-2 rounded-full ${onlineCount > 0 ? "bg-[var(--color-success)]" : "bg-[var(--color-muted-soft)]"}`}
                        />
                        <p className="text-xs text-[var(--color-muted)]">
                            {onlineCount > 0
                                ? onlineCount === 1
                                    ? "Online"
                                    : `${onlineCount} participants online`
                                : "Offline"}
                        </p>
                    </div>
                </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-[var(--color-muted)]">
                <span className="hidden items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[11px] sm:flex">
                    <Users size={13} /> {chat.members.length}
                </span>
                <button
                    type="button"
                    aria-label="Conversation options"
                    className="rounded-xl p-2 transition hover:bg-[var(--color-scrim)] hover:text-[var(--color-foreground)]"
                >
                    <MoreHorizontal size={19} />
                </button>
            </div>
        </header>
    );
}
