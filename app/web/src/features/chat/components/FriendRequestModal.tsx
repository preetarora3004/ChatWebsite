import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock3, Search, UserPlus, Users, X } from "lucide-react";

import {
    acceptFriendRequest,
    declineFriendRequest,
    fetchFriendRequests,
    searchUsers,
    sendFriendRequest,
    type FriendRequest,
    type SearchUser,
} from "../services/friendRequestApi";

interface FriendRequestsModalProps {
    open: boolean;
    onClose: () => void;
    initialRequests: FriendRequest[];
    onRequestsChange: (requests: FriendRequest[]) => void;
}

type ActiveTab = "requests" | "search";

export default function FriendRequestsModal({
    open,
    onClose,
    initialRequests,
    onRequestsChange,
}: FriendRequestsModalProps) {
    const [activeTab, setActiveTab] = useState<ActiveTab>("requests");
    const [requests, setRequests] = useState<FriendRequest[]>(initialRequests);
    const [users, setUsers] = useState<SearchUser[]>([]);
    const [query, setQuery] = useState("");
    const [sentIds, setSentIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        setRequests(initialRequests);
    }, [initialRequests]);

    useEffect(() => {
        if (!open) return;

        let active = true;

        const loadRequests = async () => {
            setLoading(true);
            setError("");

            try {
                const data = await fetchFriendRequests();

                if (active) {
                    setRequests(data);
                    onRequestsChange(data);
                }
            } catch {
                if (active) {
                    setError("Unable to load friend requests.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void loadRequests();

        return () => {
            active = false;
        };
    }, [open, onRequestsChange]);

    useEffect(() => {
        if (!open || activeTab !== "search") return;

        const normalizedQuery = query.trim();

        if (!normalizedQuery) {
            setUsers([]);
            setSearching(false);
            return;
        }

        let active = true;

        const timeout = window.setTimeout(async () => {
            setSearching(true);

            try {
                const results = await searchUsers(normalizedQuery);

                if (active) {
                    setUsers(results);
                }
            } catch {
                if (active) {
                    setUsers([]);
                    setError("Unable to search users.");
                }
            } finally {
                if (active) {
                    setSearching(false);
                }
            }
        }, 300);

        return () => {
            active = false;
            window.clearTimeout(timeout);
        };
    }, [open, activeTab, query]);

    useEffect(() => {
        if (!open) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [open, onClose]);

    const handleRequestAction = async (
        requestId: string,
        action: "accept" | "decline",
    ) => {
        setProcessingId(requestId);
        setError("");

        try {
            if (action === "accept") {
                await acceptFriendRequest(requestId);
            } else {
                await declineFriendRequest(requestId);
            }

            setRequests((current) => {
                const updated = current.filter((request) => request.id !== requestId);
                onRequestsChange(updated);
                return updated;
            });
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setProcessingId(null);
        }
    };

    const handleSendRequest = async (userId: string) => {
        setProcessingId(userId);
        setError("");

        try {
            await sendFriendRequest(userId);

            setSentIds((current) =>
                current.includes(userId) ? current : [...current, userId],
            );
        } catch {
            setError("Unable to send request. Please try again.");
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-[rgba(20,35,28,0.55)]
            p-4
            backdrop-blur-[5px]
          "
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            onClose();
                        }
                    }}
                >
                    {/* Modal shell */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="
              relative isolate
              flex max-h-[85dvh] w-full max-w-[470px]
              overflow-hidden rounded-[30px]
              p-[1.25px]
            "
                    >
                        {/* Thin, long rotating light streak */}
                        <motion.div
                            aria-hidden="true"
                            className="
                pointer-events-none absolute
                left-1/2 top-1/2
                h-[300%] w-[300%]
                -translate-x-1/2 -translate-y-1/2
              "
                            style={{
                                background: `
                  conic-gradient(
                    from 0deg,
                    transparent 0deg,
                    rgba(185,207,184,0.72) 6deg,
                    #b9cfb8 12deg,
                    #f3ebdd 36deg,
                    #ffffff 55deg,
                    #f3ebdd 78deg,
                    #b9cfb8 108deg,
                    rgba(185,207,184,0.22) 342deg,
                    transparent 355deg,
                    transparent 360deg
                  )
                `,
                            }}
                            animate={{ rotate: 360 }}
                            transition={{
                                duration: 7,
                                ease: "linear",
                                repeat: Infinity,
                            }}
                        />

                        {/* Modal content */}
                        <div
                            className="
                relative z-10
                flex min-h-0 flex-1 flex-col
                overflow-hidden rounded-[29px]
                bg-[#1c3026]
              "
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between px-6 pt-6">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="
                    flex h-11 w-11 items-center justify-center
                    rounded-2xl
                    border border-[var(--color-border)]
                    bg-[var(--color-surface-raised)]
                    text-[var(--color-accent)]
                  "
                                    >
                                        <Users size={20} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">
                                            Connections
                                        </h2>
                                        <p className="text-xs text-[var(--color-muted-soft)]">
                                            Find your people on Chatly
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={onClose}
                                    aria-label="Close modal"
                                    className="
                    flex h-9 w-9 items-center justify-center
                    rounded-xl text-[var(--color-muted)]
                    transition-colors
                    hover:bg-[var(--color-highlight)]
                    hover:text-[var(--color-foreground)]
                  "
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            {/* Tabs */}
                            <div className="mt-6 flex gap-6 border-b border-[var(--color-border)] px-6">
                                <TabButton
                                    active={activeTab === "requests"}
                                    onClick={() => {
                                        setActiveTab("requests");
                                        setError("");
                                    }}
                                    icon={<Clock3 size={15} />}
                                >
                                    Requests
                                    {requests.length > 0 && (
                                        <span
                                            className="
                      ml-1.5 rounded-full
                      bg-[var(--color-highlight)]
                      px-2 py-0.5 text-[10px]
                    "
                                        >
                                            {requests.length}
                                        </span>
                                    )}
                                </TabButton>

                                <TabButton
                                    active={activeTab === "search"}
                                    onClick={() => {
                                        setActiveTab("search");
                                        setError("");
                                    }}
                                    icon={<UserPlus size={15} />}
                                >
                                    Find people
                                </TabButton>
                            </div>

                            {/* Content */}
                            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                                {error && (
                                    <div
                                        className="
                    mb-4 rounded-xl
                    border border-[rgba(217,169,160,0.25)]
                    bg-[rgba(217,169,160,0.08)]
                    px-4 py-3 text-sm text-[var(--color-danger)]
                  "
                                    >
                                        {error}
                                    </div>
                                )}

                                {activeTab === "requests" ? (
                                    <div className="space-y-3">
                                        {loading ? (
                                            <LoadingState />
                                        ) : requests.length === 0 ? (
                                            <EmptyState
                                                icon={<Users size={25} />}
                                                title="No pending requests"
                                                description="When someone sends you a friend request, it will appear here."
                                            />
                                        ) : (
                                            requests.map((request) => (
                                                <div
                                                    key={request.id}
                                                    className="
                            flex items-center justify-between gap-3
                            rounded-2xl
                            border border-[var(--color-border)]
                            bg-[var(--color-surface)]
                            p-3
                          "
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <Avatar username={request.sender.username} />

                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-[var(--color-foreground)]">
                                                                {request.sender.username}
                                                            </p>
                                                            <p className="text-xs text-[var(--color-muted-soft)]">
                                                                Wants to connect with you
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <button
                                                            disabled={processingId === request.id}
                                                            onClick={() =>
                                                                handleRequestAction(request.id, "decline")
                                                            }
                                                            className="
                                rounded-xl px-3 py-2
                                text-xs font-medium
                                text-[var(--color-muted)]
                                transition-colors
                                hover:bg-[var(--color-highlight)]
                                disabled:opacity-50
                              "
                                                        >
                                                            Decline
                                                        </button>

                                                        <button
                                                            disabled={processingId === request.id}
                                                            onClick={() =>
                                                                handleRequestAction(request.id, "accept")
                                                            }
                                                            className="
                                flex items-center gap-1.5
                                rounded-xl bg-[var(--color-accent)]
                                px-3 py-2 text-xs font-semibold
                                text-[var(--color-background)]
                                transition-opacity hover:opacity-90
                                disabled:opacity-50
                              "
                                                        >
                                                            <Check size={14} />
                                                            Accept
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                ) : (
                                    <div>
                                        {/* Search input */}
                                        <div className="search-shell flex items-center gap-2.5 px-2 py-3.5">
                                            <Search
                                                size={17}
                                                className="shrink-0 text-[var(--color-muted)]"
                                            />

                                            <input
                                                value={query}
                                                onChange={(event) => setQuery(event.target.value)}
                                                placeholder="Search by username..."
                                                className="search-input w-full text-sm"
                                            />

                                            {query && (
                                                <button
                                                    onClick={() => setQuery("")}
                                                    aria-label="Clear search"
                                                    className="text-[var(--color-muted-soft)] hover:text-[var(--color-foreground)]"
                                                >
                                                    <X size={15} />
                                                </button>
                                            )}

                                        </div>
                                        <div className="mt-4 space-y-3">
                                            {searching ? (
                                                <LoadingState />
                                            ) : !query.trim() ? (
                                                <EmptyState
                                                    icon={<Search size={24} />}
                                                    title="Find your people"
                                                    description="Search for someone by their username."
                                                />
                                            ) : users.length === 0 ? (
                                                <EmptyState
                                                    icon={<Users size={24} />}
                                                    title="No users found"
                                                    description="Try searching with another username."
                                                />
                                            ) : (
                                                users.map((user) => {
                                                    const sent = sentIds.includes(user.id);

                                                    return (
                                                        <div
                                                            key={user.id}
                                                            className="
                                flex items-center justify-between gap-3
                                rounded-2xl
                                border border-[var(--color-border)]
                                bg-[var(--color-surface)]
                                p-3
                              "
                                                        >
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <Avatar username={user.username} />

                                                                <p className="truncate text-sm font-medium text-[var(--color-foreground)]">
                                                                    {user.username}
                                                                </p>
                                                            </div>

                                                            <button
                                                                disabled={sent || processingId === user.id}
                                                                onClick={() => handleSendRequest(user.id)}
                                                                className={`
                                  flex shrink-0 items-center gap-1.5
                                  rounded-xl px-3 py-2 text-xs font-semibold
                                  transition-colors
                                  ${sent
                                                                        ? "bg-[var(--color-highlight)] text-[var(--color-muted)]"
                                                                        : "bg-[var(--color-accent)] text-[var(--color-background)] hover:opacity-90"
                                                                    }
                                  disabled:opacity-60
                                `}
                                                            >
                                                                {sent ? (
                                                                    <>
                                                                        <Check size={14} />
                                                                        Sent
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <UserPlus size={14} />
                                                                        Add
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div
                                className="
                border-t border-[var(--color-border)]
                px-6 py-4
              "
                            >
                                <p className="text-center text-[11px] text-[var(--color-muted-soft)]">
                                    Build meaningful connections on Chatly.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

function TabButton({
    active,
    onClick,
    icon,
    children,
}: {
    active: boolean;
    onClick: () => void;
    icon: ReactNode;
    children: ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            className={`
        relative flex items-center gap-2
        pb-3 text-sm font-medium transition-colors
        ${active
                    ? "text-[var(--color-foreground)]"
                    : "text-[var(--color-muted-soft)] hover:text-[var(--color-foreground)]"
                }
      `}
        >
            {icon}
            {children}

            {active && (
                <span
                    aria-hidden="true"
                    className="
            absolute bottom-0 left-0 right-0
            h-[2px] rounded-full
            bg-[var(--color-accent)]
          "
                />
            )}
        </button>
    );
}

function Avatar({ username }: { username: string }) {
    return (
        <div
            className="
      flex h-10 w-10 shrink-0 items-center justify-center
      rounded-full
      border border-[var(--color-border)]
      bg-[var(--color-surface-raised)]
      text-sm font-semibold text-[var(--color-foreground)]
    "
        >
            {username.charAt(0).toUpperCase()}
        </div>
    );
}

function LoadingState() {
    return (
        <div className="flex justify-center py-10">
            <div
                className="
        h-6 w-6 animate-spin rounded-full
        border-2 border-[var(--color-border)]
        border-t-[var(--color-accent)]
      "
            />
        </div>
    );
}

function EmptyState({
    icon,
    title,
    description,
}: {
    icon: ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="flex flex-col items-center py-10 text-center">
            <div
                className="
        mb-4 flex h-14 w-14 items-center justify-center
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        text-[var(--color-muted)]
      "
            >
                {icon}
            </div>

            <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
                {title}
            </h3>

            <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-[var(--color-muted-soft)]">
                {description}
            </p>
        </div>
    );
}
