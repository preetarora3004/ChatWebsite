import { useCallback, useEffect, useMemo, useReducer, useState } from "react";

import FriendRequestsModal from "../components/FriendRequestModal";

import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import { LogOut, MessageCircle, Plus, Search, Settings } from "lucide-react";

import ChatLoader from "../components/Loader";

import type {
    ChatContext,
    Dashboard,
    DisplayMessage,
} from "../types/chat.types";

import { fetchDashboard } from "../services/chatApi";
import type { FriendRequest } from "../services/friendRequestApi";
import { useChatSocket } from "../hooks/useChatSocket";
import { chatReducer } from "../state/chat.reducer";
import { initialChatState } from "../state/chat.initial-state";

import { getChatSummaries, getInitialMessages } from "../utils/chat.utilts";

import {
    isIncomingMessage,
    isIncomingPresence,
    isIncomingTyping,
} from "../utils/socket.utils";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, UserPlus, X } from "lucide-react";

import type { IncomingFriendRequest } from "../types/chat.types";

import { isIncomingFriendRequest } from "../utils/socket.utils";

const WS_URL = "ws://localhost:8080";

export default function ChatLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const [dashboard, setDashboard] = useState<Dashboard | null>(null);
    const [friendRequestsOpen, setFriendRequestsOpen] = useState(false);

    const [loading, setLoading] = useState(true);
    const [dashboardError, setDashboardError] = useState<string | null>(null);

    const [friendRequestNotification, setFriendRequestNotification] = useState<
        IncomingFriendRequest["payload"] | null
    >(null);

    const [search, setSearch] = useState("");

    const [username] = useState(() => sessionStorage.getItem("username") ?? "");

    const [chatState, dispatch] = useReducer(chatReducer, initialChatState);

    const { messages, presence, typing } = chatState;

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
            try {
                const dashboardData = await fetchDashboard();

                if (!active) return;

                setDashboard(dashboardData);

                dispatch({
                    type: "INITIALIZE_MESSAGES",
                    payload: getInitialMessages(dashboardData),
                });
            } catch (error) {
                if (!active) return;

                console.error("Dashboard fetch failed:", error);

                setDashboardError("Unable to load your conversations.");
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!username) {
            navigate("/login", { replace: true });
        }
    }, [username, navigate]);

    const handleSocketMessage = useCallback(
        (data: unknown) => {
            // Friend request event
            if (isIncomingFriendRequest(data)) {
                const request = data.payload;

                if (request.recieverId !== dashboard?.id) return;

                setDashboard((current) => {
                    if (!current) return current;

                    const requests = current.recieverRequest ?? [];

                    if (requests.some((item) => item.id === request.id)) {
                        return current;
                    }

                    return {
                        ...current,
                        recieverRequest: [request, ...requests],
                    };
                });

                setFriendRequestNotification(request);

                return;
            }

            if (isIncomingPresence(data)) {
                dispatch({
                    type: "PRESENCE_UPDATED",
                    payload: {
                        chatId: data.payload.chatId,
                        activeUsers: data.payload.activeUsers.map(
                            (user) => user.participantId,
                        ),
                    },
                });

                return;
            }

            if (isIncomingTyping(data)) {
                const { chatId, senderId } = data.payload;

                dispatch({
                    type: "TYPING_UPDATED",
                    payload: {
                        chatId,
                        userId: senderId,
                        isTyping: data.event === "typing",
                    },
                });

                return;
            }


            if (!isIncomingMessage(data)) {
                console.warn("Unknown WebSocket event:", data);
                return;
            }

            const payload = data.payload;

            const receivedMessage: DisplayMessage = {
                id: payload.id ?? payload.clientMessageId ?? crypto.randomUUID(),
                clientMessageId: payload.clientMessageId,
                senderId: payload.senderId,
                chatId: payload.chatId,
                content: payload.content,
                timestamp: payload.timestamp ?? new Date().toISOString(),
                isOwn: payload.senderId === dashboard?.id,
                status: "sent",
            };

            dispatch({
                type: "MESSAGE_RECEIVED",
                payload: receivedMessage,
            });
        },
        [dashboard?.id],
    );
    const { status, send, disconnect } = useChatSocket({
        url: WS_URL,
        enabled: Boolean(username && dashboard && !loading),
        onMessage: handleSocketMessage,
    });

    useEffect(() => {
        if (status !== "disconnected") return;

        dispatch({ type: "CLEAR_PRESENCE" });
        dispatch({ type: "CLEAR_TYPING" });
    }, [status]);

    const sendMessage = useCallback(
        (chatId: string, content: string): boolean => {
            const trimmedContent = content.trim();

            if (!trimmedContent || !dashboard) {
                return false;
            }

            const clientMessageId = crypto.randomUUID();
            const timestamp = new Date().toISOString();

            const sent = send({
                event: "authenticate-request",
                payload: {
                    clientMessageId,
                    chatId,
                    content: trimmedContent,
                },
            });

            if (!sent) return false;

            const optimisticMessage: DisplayMessage = {
                id: clientMessageId,
                clientMessageId,
                senderId: dashboard.id,
                chatId,
                content: trimmedContent,
                timestamp,
                isOwn: true,
                status: "sending",
            };

            dispatch({
                type: "MESSAGE_RECEIVED",
                payload: optimisticMessage,
            });

            return true;
        },
        [dashboard, send],
    );

    const requestPresence = useCallback(
        (chatId: string): boolean => {
            return send({
                event: "presence-service",
                payload: { chatId },
            });
        },
        [send],
    );

    const sendTyping = useCallback(
        (chatId: string): boolean => {
            return send({
                event: "user-typing",
                payload: { chatId },
            });
        },
        [send],
    );

    const sendTypingOff = useCallback(
        (chatId: string): boolean => {
            return send({
                event: "user-typing-off",
                payload: { chatId },
            });
        },
        [send],
    );

    const handleLogout = useCallback(() => {
        sessionStorage.removeItem("username");

        disconnect();

        navigate("/login", { replace: true });
    }, [disconnect, navigate]);

    const handleFriendRequestsChange = useCallback(
        (requests: FriendRequest[]) => {
            setDashboard((current) =>
                current ? { ...current, recieverRequest: requests } : current,
            );
        },
        [],
    );

    const chats = useMemo(() => {
        if (!dashboard) return [];

        return getChatSummaries(dashboard).map((chat) => {
            const chatMessages = messages[chat.id] ?? [];

            return {
                ...chat,
                lastMessage: chatMessages[0]?.content ?? chat.lastMessage,
            };
        });
    }, [dashboard, messages]);

    const filteredChats = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return chats;

        return chats.filter((chat) => chat.name.toLowerCase().includes(query));
    }, [chats, search]);

    if (loading) {
        return <ChatLoader />;
    }

    if (dashboardError || !dashboard) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[var(--color-background)] text-[var(--color-foreground)]">
                <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center shadow-2xl">
                    <p className="text-sm text-[var(--color-muted)]">
                        {dashboardError ?? "Dashboard not available."}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-5 rounded-xl bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-[var(--color-background)] transition hover:bg-[var(--color-accent)]"
                    >
                        Try again
                    </button>
                </div>
            </main>
        );
    }

    const context: ChatContext = {
        userId: dashboard.id,
        username: dashboard.username,

        status,
        messages,
        chats,
        presence,
        typing,

        sendMessage,
        requestPresence,
        sendTyping,
        sendTypingOff,
    };

    return (
        <main className="app-background relative h-[100dvh] w-full overflow-hidden p-3 text-[var(--color-foreground)]">
            <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[var(--color-accent)]/10 blur-[130px]" />

            <div className="pointer-events-none absolute -bottom-48 -right-40 h-[550px] w-[550px] rounded-full bg-[var(--color-accent)]/5 blur-[150px]" />

            <div className="relative mx-auto flex h-full min-w-0 max-w-[1600px] app-shell overflow-hidden rounded-[28px]">
                <aside className="relative chat-sidebar flex w-[320px] shrink-0 flex-col">
                    <div className="flex items-center justify-between px-6 py-6">
                        <div className="flex items-center gap-3">
                            <div className="brand-mark flex h-11 w-11 items-center justify-center rounded-2xl">
                                <MessageCircle size={21} strokeWidth={2.2} />
                            </div>

                            <div>
                                <h1 className="text-lg font-semibold tracking-tight">Chatly</h1>

                                <p className="text-[10px] uppercase tracking-[2px] text-[var(--color-muted)]">
                                    Stay connected
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => setFriendRequestsOpen(true)}
                            aria-label="Friend requests"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-muted)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-accent)]/5 hover:text-[var(--color-accent)]"
                        >
                            <Plus size={18} />
                        </button>
                    </div>

                    <div className="px-5 pb-6">
                        <div className="search-shell flex items-center gap-3 px-4 py-3.5">
                            <Search size={17} className="text-[var(--color-muted)]" />

                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search conversations..."
                                className="search-input text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-3">
                        <div className="mb-4 flex items-center justify-between px-3">
                            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[var(--color-muted)]">
                                Conversations
                            </p>

                            <span className="rounded-full bg-[var(--color-accent)]/[0.06] px-2 py-1 text-[10px] text-[var(--color-muted)]">
                                {filteredChats.length}
                            </span>
                        </div>

                        <div className="space-y-2">
                            {filteredChats.map((chat) => {
                                const active = location.pathname === `/chat/${chat.id}`;

                                return (
                                    <Link
                                        key={chat.id}
                                        to={`/chat/${chat.id}`}
                                        className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 transition-all duration-200 ${active
                                                ? "border-[var(--color-accent)]/25 bg-[var(--color-accent)]/[0.09] shadow-sm"
                                                : "border-transparent hover:border-[var(--color-accent)]/10 hover:bg-[var(--color-accent)]/[0.04]"
                                            }`}
                                    >
                                        {active && (
                                            <span className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-[var(--color-accent)]" />
                                        )}

                                        <div
                                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold ${active
                                                    ? "bg-[var(--color-accent)] text-[var(--color-background)] shadow-lg"
                                                    : "bg-[var(--color-highlight)] text-[var(--color-foreground)]"
                                                }`}
                                        >
                                            {chat.name.slice(0, 2).toUpperCase()}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p
                                                className={`truncate text-sm font-medium ${active
                                                        ? "text-[var(--color-foreground)]"
                                                        : "text-[var(--color-muted)]"
                                                    }`}
                                            >
                                                {chat.name}
                                            </p>

                                            <p className="mt-1 truncate text-xs text-[var(--color-muted)]">
                                                {chat.lastMessage}
                                            </p>
                                        </div>

                                        {active && (
                                            <div className="h-2 w-2 shrink-0 rounded-full bg-[#B9CFB8]/30 " />
                                        )}
                                    </Link>
                                );
                            })}

                            {filteredChats.length === 0 && (
                                <p className="px-3 py-8 text-center text-xs text-[var(--color-muted)]">
                                    No conversations found
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-[var(--color-accent)]/15 p-4">
                        <div className="flex items-center justify-between rounded-2xl border border-[var(--color-accent)]/15 bg-[var(--color-highlight)]/65 p-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-muted)] to-[var(--color-muted)] text-sm font-semibold text-[var(--color-background)]">
                                    {dashboard.username.slice(0, 2).toUpperCase()}
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-[var(--color-foreground)]">
                                        {dashboard.username[0].toUpperCase() +
                                            dashboard.username.substring(
                                                1,
                                                dashboard.username.length,
                                            )}
                                    </p>

                                    <div className="mt-1 flex items-center gap-1.5">
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${status === "connected"
                                                    ? "bg-[var(--color-accent)]"
                                                    : "bg-[var(--color-muted-soft)]"
                                                }`}
                                        />

                                        <p className="text-[11px] capitalize text-[var(--color-muted)]">
                                            {status}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex shrink-0 gap-1">
                                <button
                                    aria-label="Settings"
                                    className="rounded-xl p-2 text-[var(--color-muted)] transition hover:bg-[var(--color-accent)]/[0.06] hover:text-[var(--color-accent)]"
                                >
                                    <Settings size={17} />
                                </button>

                                <button
                                    onClick={handleLogout}
                                    aria-label="Logout"
                                    className="rounded-xl p-2 text-[var(--color-muted)] transition hover:bg-[var(--color-danger)]/10 hover:text-[var(--color-danger)]"
                                >
                                    <LogOut size={17} />
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>

                <section className="chat-workspace relative min-w-0 flex-1 overflow-hidden">
                    <div className="relative h-full">
                        <Outlet context={context} />
                    </div>
                </section>
            </div>

            <AnimatePresence>
                {friendRequestNotification && (
                    <motion.div
                        initial={{ opacity: 0, y: -15, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="
                fixed right-6 top-6 z-[200]
                w-[340px] max-w-[calc(100vw-32px)]
                rounded-2xl
                border border-[var(--color-border)]
                bg-[var(--color-surface)]
                p-4 shadow-2xl
            "
                    >
                        <div className="flex items-start gap-3">
                            <div
                                className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-xl bg-[var(--color-accent)]/10
                    text-[var(--color-accent)]
                "
                            >
                                <Bell size={19} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-[var(--color-foreground)]">
                                    New friend request
                                </p>

                                <p className="mt-1 text-xs text-[var(--color-muted)]">
                                    <span className="font-semibold text-[var(--color-foreground)]">
                                        {friendRequestNotification.sender.username}
                                    </span>{" "}
                                    wants to connect with you.
                                </p>

                                <button
                                    onClick={() => {
                                        setFriendRequestsOpen(true);
                                        setFriendRequestNotification(null);
                                    }}
                                    className="
                            mt-3 flex items-center gap-2
                            text-xs font-semibold
                            text-[var(--color-accent)]
                            transition-opacity hover:opacity-75
                        "
                                >
                                    <UserPlus size={14} />
                                    View request
                                </button>
                            </div>

                            <button
                                onClick={() => setFriendRequestNotification(null)}
                                aria-label="Dismiss notification"
                                className="text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <FriendRequestsModal
                open={friendRequestsOpen}
                onClose={() => setFriendRequestsOpen(false)}
                initialRequests={dashboard.recieverRequest ?? []}
                onRequestsChange={handleFriendRequestsChange}
            />
        </main>
    );
}
