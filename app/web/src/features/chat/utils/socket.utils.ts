import type {
    IncomingMessage,
    IncomingPresence,
    IncomingTyping,
} from "../types/chat.types";

import type { IncomingFriendRequest } from "../types/chat.types";


export function isIncomingFriendRequest(
    data: unknown,
): data is IncomingFriendRequest {
    if (!data || typeof data !== "object") return false;

    const message = data as Record<string, unknown>;

    if (message.event !== "friend-request") return false;

    const payload = message.payload;

    if (!payload || typeof payload !== "object") return false;

    const request = payload as Record<string, unknown>;
    const sender = request.sender;

    return (
        typeof request.id === "string" &&
        typeof request.recieverId === "string" &&
        typeof request.status === "string" &&
        typeof request.createdAt === "string" &&
        !!sender &&
        typeof sender === "object" &&
        typeof (sender as Record<string, unknown>).id === "string" &&
        typeof (sender as Record<string, unknown>).username === "string"
    );
}

export function isIncomingMessage(data: unknown): data is IncomingMessage {
    if (typeof data !== "object" || data === null) {
        return false;
    }

    const candidate = data as Record<string, unknown>;
    const payload = candidate.payload;

    if (
        candidate.event !== "message" ||
        typeof payload !== "object" ||
        payload === null
    ) {
        return false;
    }

    const message = payload as Record<string, unknown>;

    return (
        typeof message.senderId === "string" &&
        typeof message.chatId === "string" &&
        typeof message.content === "string" &&
        (message.id === undefined || typeof message.id === "string") &&
        (message.clientMessageId === undefined ||
            typeof message.clientMessageId === "string") &&
        (message.timestamp === undefined || typeof message.timestamp === "string")
    );
}

export function isIncomingPresence(data: unknown): data is IncomingPresence {
    if (typeof data !== "object" || data === null) {
        return false;
    }

    const candidate = data as Record<string, unknown>;
    const payload = candidate.payload;

    if (
        candidate.event !== "presence" ||
        typeof payload !== "object" ||
        payload === null
    ) {
        return false;
    }

    const presence = payload as Record<string, unknown>;

    return (
        typeof presence.chatId === "string" &&
        Array.isArray(presence.activeUsers) &&
        presence.activeUsers.every(
            (user) =>
                typeof user === "object" &&
                user !== null &&
                typeof (user as Record<string, unknown>).participantId === "string",
        )
    );
}

export function isIncomingTyping(data: unknown): data is IncomingTyping {
    if (typeof data !== "object" || data === null) {
        return false;
    }

    const candidate = data as Record<string, unknown>;
    const payload = candidate.payload;

    if (candidate.event !== "typing" && candidate.event !== "typing-off") {
        return false;
    }

    if (typeof payload !== "object" || payload === null) {
        return false;
    }

    const typing = payload as Record<string, unknown>;

    return (
        typeof typing.chatId === "string" && typeof typing.senderId === "string"
    );
}
