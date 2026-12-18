import type { MessageStatus } from "../../../../packages/db/generated/prisma/enums";
import { serverMap, userMap } from "../repository/repository";
import type { AuthenticatedWebSocket, WebSocketEventMap } from "../types/types";
import type {
    MessageServer,
    ParticipantCache,
    ServerSideEvents,
} from "@workspace/contracts";

export function returnParams<const K extends readonly string[]>(
    url: string,
    base: string,
    ...args: K
): { [I in keyof K]: string | null } {
    const params = new URL(url, base).searchParams;

    return args.map((key) => params.get(key)) as {
        [I in keyof K]: string | null;
    };
}

export function notify<K extends keyof WebSocketEventMap>(
    event: K,
    payload: WebSocketEventMap[K],
) {
    const message = JSON.stringify(payload);

    switch (event) {
        case "presence":
            userMap.forEach((value) => {
                value.ws.send(message);
            });
            break;

        case "typing":
    }
}

export function getCookie(cookieHeader: string | undefined, name: string) {
    if (!cookieHeader) return undefined;

    const cookies = cookieHeader.split(";");

    const cookie = cookies.find((item) => item.trim().startsWith(`${name}=`));

    return cookie?.trim().slice(name.length + 1);
}

export function getServerSocket() {
    for (const [key, value] of serverMap) {
        if (value.isOnline) {
            return value.ws;
        }
    }
}

export function markDelivered(data: ServerSideEvents["message-delivered"]) {
    const server = getServerSocket();

    server
        ? server.send(
            JSON.stringify({
                event: "message-delivered",
                payload: {
                    messageId: data.messageId,
                    chatId: data.chatId,
                    senderId: data.senderId,
                },
            }),
        )
        : null;
}

export function sendMessage(data: {
    messageId: string,
    chatId: string,
    senderId: string,
    content: string,
    clientMessageId: string,
    members: { userId: string }[],
    status: MessageStatus
}) {
    console.log(data)
    data.members.forEach((idx) => {
        if (idx.userId !== data.senderId) {
            let connection = userMap.get(idx.userId);

            if (connection && connection.isOnline) {

                markDelivered({ messageId: data.messageId, chatId: data.chatId, senderId: data.senderId })

                connection.ws.send(
                    JSON.stringify({
                        event: "message",
                        payload: {
                            chatId: data.chatId,
                            senderId: data.senderId,
                            content: data.content,
                            clientMessageId: data.clientMessageId,
                            status: data.status
                        } satisfies ServerSideEvents["message"],
                    }),
                );
            }
        }
    });

    return;
}

export function notifyPresence(chatId: string, participants: ParticipantCache) {
    // Otpmised for 1 on 1 conversation
    // Can I do when 1 participant fetches the isOnline, whoever is online gets updated with it
    // Check for stale

    let activeUsers: Array<{ participantId: string }> = new Array();

    participants.participants.forEach((idx) => {
        let user = userMap.get(idx.userId);

        if (user && user.isOnline) {
            activeUsers.push({ participantId: idx.userId });
        }
    });

    participants.participants.forEach((idx) => {
        let user = userMap.get(idx.userId);

        if (user && user.isOnline) {
            user.ws.send(
                JSON.stringify({
                    event: "presence",
                    payload: {
                        chatId: chatId,
                        activeUsers: activeUsers,
                    } as ServerSideEvents["presence"],
                }),
            );
        }
    });

    return true;
}

export function typingIndicator(
    event: keyof ServerSideEvents,
    chatId: string,
    participants: ParticipantCache,
    senderId: string,
) {
    participants.participants.forEach((idx) => {
        if (senderId !== idx.userId) {
            let user = userMap.get(idx.userId);

            console.log(idx.userId);

            if (user && user.isOnline) {
                user.ws.send(
                    JSON.stringify({
                        event,
                        payload: {
                            chatId: chatId,
                            senderId: senderId,
                        } as ServerSideEvents[typeof event],
                    }),
                );
            }
        }
    });

    return true;
}

export async function handleMessage<K extends MessageServer>(
    data: K,
    ws: AuthenticatedWebSocket,
) {
    switch (data.event) {
        case "authenticate-request":
            var serverSocket = getServerSocket();

            if (!serverSocket) {
                return false;
            }

            serverSocket.send(
                JSON.stringify({
                    event: "message-service",
                    payload: {
                        userId: ws.id,
                        content: data.payload.content,
                        chatId: data.payload.chatId,
                        clientMessageId: data.payload.clientMessageId,
                    } satisfies ServerSideEvents["message-service"],
                }),
            );
            return true;

        case "message-client":
            if (!data.payload.recieverId) {
                return;
            }
            sendMessage({
                messageId: data.payload.messageId,
                chatId: data.payload.chatId,
                senderId: data.payload.userId,
                content: data.payload.content,
                clientMessageId: data.payload.clientMessageId,
                members: data.payload.recieverId,
                status: data.payload.status
            });
            return;

        case "presence-service":
            if (!data.payload.chatId) {
                console.log("empty");
                return;
            }

            serverSocket = getServerSocket();

            if (!serverSocket) {
                return false;
            }

            serverSocket.send(
                JSON.stringify({
                    event: "presence-service",
                    payload: {
                        chatId: data.payload.chatId,
                    },
                }),
            );

            return true;

        case "presence-client":
            if (!data.payload.chatId || !data.payload.chatMembers) {
                return;
            }

            console.log("Notify");

            return notifyPresence(data.payload.chatId, data.payload.chatMembers);

        case "user-typing":
            console.log("typing-service");

            console.log(data.payload);

            if (!data.payload.chatId) {
                return;
            }

            serverSocket = getServerSocket();

            if (!serverSocket) {
                return false;
            }

            serverSocket.send(
                JSON.stringify({
                    event: "typing-service",
                    payload: {
                        senderId: ws.id,
                        chatId: data.payload.chatId,
                    } as ServerSideEvents["typing-service"],
                }),
            );

            return true;

        case "typing-client":
            if (!data.payload) {
                return;
            }

            return typingIndicator(
                "typing",
                data.payload.chatId,
                data.payload.participants,
                data.payload.senderId,
            );

        case "user-typing-off":
            if (!data.payload) {
                return;
            }

            serverSocket = getServerSocket();

            if (!serverSocket) {
                return false;
            }

            serverSocket.send(
                JSON.stringify({
                    event: "typing-off-service",
                    payload: {
                        chatId: data.payload.chatId,
                        senderId: ws.id,
                    },
                }),
            );

            return true;

        case "friend-request":
            const reciever = userMap.get(data.payload.recieverId);

            if (!reciever) {
                return;
            }

            if (reciever.isOnline) {
                reciever.ws.send(
                    JSON.stringify({
                        event: "friend-request",
                        payload: {
                            id: data.payload.id,
                            recieverId: data.payload.recieverId,
                            status: data.payload.status,
                            createdAt: data.payload.createdAt,
                            sender: {
                                id: data.payload.sender.id,
                                username: data.payload.sender.username,
                            },
                        },
                    }),
                );
            }

            return;

        case "typing-off-client":
            if (!data.payload) {
                return;
            }

            return typingIndicator(
                "typing-off",
                data.payload.chatId,
                data.payload.participants,
                data.payload.senderId,
            );
    }
}
