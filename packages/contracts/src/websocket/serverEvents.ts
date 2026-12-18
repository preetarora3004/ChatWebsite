import type { MessageStatus, RequestStatus } from "@workspace/db/client";
import type { ParticipantCache } from "../cache/cache-contract";

export type ServerSideEvents = {
    "authenticate-request": {
        chatId: string;
        content: string;
        clientMessageId: string;
    };

    "message-service": {
        userId: string;
        chatId: string;
        content: string;
        clientMessageId: string;
    };

    "message-client": {
        messageId: string
        userId: string;
        chatId: string;
        status: MessageStatus
        recieverId: { userId: string }[] | null;
        content: string;
        clientMessageId: string;
    };

    message: {
        senderId: string;
        chatId: string;
        content: string;
        clientMessageId: string;
        status: string
    };

    "message-delivered": {
        messageId: string;
        chatId: string;
        senderId: string;
    };

    "message-seen": {
        messageId: string;
        chatId: string;
        recieverId: string;
    };

    "presence-service": {
        chatId: string;
    };

    "presence-client": {
        chatId: string;
        chatMembers: ParticipantCache;
    };

    "user-typing": {
        chatId: string;
    };

    "typing-service": {
        senderId: string;
        chatId: string;
    };

    "typing-client": {
        senderId: string;
        chatId: string;
        participants: ParticipantCache;
    };

    typing: {
        senderId: string;
        chatId: string;
    };

    "friend-request": {
        id: string;
        recieverId: string;
        status: RequestStatus;
        createdAt: Date;
        sender: {
            id: string;
            username: string;
        };
    };

    "user-typing-off": {
        chatId: string;
    };

    "typing-off-service": {
        chatId: string;
        senderId: string;
    };

    "typing-off-client": {
        senderId: string;
        chatId: string;
        participants: ParticipantCache;
    };

    "typing-off": {
        senderId: string;
        chatId: string;
    };

    presence: {
        chatId: string;
        activeUsers: { participantId: string }[];
    };

    "invalid-message": {
        senderId: string;
        error: string;
    };
};

export type ClientSideEvent = {
    "message-service": {
        userId: string;
        chatId: string;
        recieverId: { userId: string }[] | null;
        content: string;
        clientMessageId: string;
    };
};

export type ServerEventNames = keyof ServerSideEvents;

// export type MessageServer<K extends keyof ServerSideEvents> = {
//     event: K;
//     payload: ServerSideEvents[K];
// };
//
export type MessageServer = {
    [K in keyof ServerSideEvents]: {
        event: K;
        payload: ServerSideEvents[K];
    };
}[keyof ServerSideEvents];

export const transition = {
    "message-service": "message-client",
};
