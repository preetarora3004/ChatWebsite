import type {
    MessageServer,
    ParticipantCache,
    ServerSideEvents,
} from "@workspace/contracts";
import type WebSocket from "ws";
import { eventBus } from "../../infrastructure/websocket/ws-composition";

export async function handleMessage(message: MessageServer, ws: WebSocket) {
    let cache;
    switch (message.event) {
        case "message-service":
            const members = (await eventBus.publish("message-service", {
                content: message.payload.content,
                userId: message.payload.userId,
                chatId: message.payload.chatId,
                clientMessageId: message.payload.clientMessageId
            })) as ServerSideEvents["message-client"];

            ws.send(
                JSON.stringify({
                    event: "message-client",
                    payload: {
                        messageId: members.messageId,
                        userId: members.userId,
                        content: members.content,
                        chatId: members.chatId,
                        clientMessageId: members.clientMessageId,
                        status: members.status,
                        recieverId: members.recieverId,
                    } satisfies ServerSideEvents["message-client"],
                }),
            );

            return;

        case "presence-service":
            cache = (await eventBus.publish("presence-service", {
                chatId: message.payload.chatId,
            })) as ParticipantCache;

            ws.send(
                JSON.stringify({
                    event: "presence-client",
                    payload: {
                        chatId: message.payload.chatId,
                        chatMembers: cache,
                    },
                }),
            );

            return;

        case "typing-service":
            cache = (await eventBus.publish("typing-service", {
                chatId: message.payload.chatId,
                userId: message.payload.senderId,
            })) as ParticipantCache;

            ws.send(
                JSON.stringify({
                    event: "typing-client",
                    payload: {
                        senderId: message.payload.senderId,
                        chatId: message.payload.chatId,
                        participants: cache,
                    },
                }),
            );

            return;

        case "typing-off-service":
            cache = (await eventBus.publish("typing-off-service", {
                chatId: message.payload.chatId,
                userId: message.payload.senderId,
            })) as ParticipantCache;

            ws.send(
                JSON.stringify({
                    event: "typing-off-client",
                    payload: {
                        senderId: message.payload.senderId,
                        chatId: message.payload.chatId,
                        participants: cache,
                    },
                }),
            );

            return true;
    }
}
