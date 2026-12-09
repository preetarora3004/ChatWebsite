import { useEffect, useRef } from "react";

import { useOutletContext, useParams } from "react-router-dom";

import type { ChatContext } from "../types/chat.types";

import { useChatTyping } from "../hooks/useChatTyping";

import ChatHeader from "../components/chat/ChatHeader";
import ChatInput from "../components/chat/ChatInput";
import TypingIndicator from "../components/chat/TypingIndicator";

export default function ChatConversation() {
    const { chatId } = useParams<{ chatId: string }>();

    const {
        userId,
        status,
        messages,
        chats,
        presence,
        typing,
        sendMessage,
        requestPresence,
        sendTyping,
        sendTypingOff,
    } = useOutletContext<ChatContext>();

    const bottomRef = useRef<HTMLDivElement | null>(null);

    const chat = chats.find((item) => item.id === chatId);

    const chatMessages = chatId ? (messages[chatId] ?? []) : [];

    const otherParticipants =
        chat?.members.filter((member) => member.userId !== userId) ?? [];

    const activeUsers = presence[chatId ?? ""] ?? [];

    const onlineParticipants = otherParticipants.filter((member) =>
        activeUsers.includes(member.userId),
    );

    const typingUserIds = (typing[chatId ?? ""] ?? []).filter(
        (id) => id !== userId,
    );

    const typingUsernames = typingUserIds
        .map(
            (id) =>
                otherParticipants.find((member) => member.userId === id)?.username,
        )
        .filter((username): username is string => username !== undefined);

    const { notifyTyping, stopTyping } = useChatTyping({
        chatId: chatId ?? "",
        enabled: Boolean(chatId && status === "connected"),
        sendTyping,
        sendTypingOff,
    });

    useEffect(() => {
        if (!chatId || status !== "connected") return;

        requestPresence(chatId);
    }, [chatId, status, requestPresence]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [chatId, chatMessages.length, typingUsernames.length]);

    if (!chatId || !chat) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-sm text-[var(--color-muted-soft)]">
                    Conversation not found
                </p>
            </div>
        );
    }

    const handleSendMessage = (content: string): boolean => {
        stopTyping();
        return sendMessage(chatId, content);
    };

    return (
        <div className="flex h-full min-h-0 min-w-0 flex-col">

            <ChatHeader chat={chat} onlineCount={onlineParticipants.length} />

            <div className="message-area flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-6">
                <div className="mx-auto flex w-full max-w-4xl min-w-0 flex-1 flex-col gap-5">
                    {chatMessages.toReversed().map((message) => {
                        const isOwn = message.senderId === userId;

                        return (
                            <div
                                key={message.id}
                                className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={
                                        isOwn
                                            ? "message-bubble message-bubble-own"
                                            : "message-bubble"
                                    }
                                >
                                    <p className="break-words text-sm leading-relaxed">
                                        {message.content}
                                    </p>

                                    <div className="mt-2 flex justify-end">
                                        <span
                                            className={`text-[10px] ${isOwn
                                                    ? "text-[var(--color-muted-soft)]"
                                                    : "text-[var(--color-muted-soft)]"
                                                }`}
                                        >
                                            {new Date(message.timestamp).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {typingUsernames.map((username) => (
                        <TypingIndicator key={username} username={username} />
                    ))}

                    <div ref={bottomRef} />
                </div>
            </div>

            <ChatInput
                connected={status === "connected"}
                onSend={handleSendMessage}
                onTyping={notifyTyping}
                onStopTyping={stopTyping}
            />
        </div>
    );
}
