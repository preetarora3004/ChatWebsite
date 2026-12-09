import { WSClient } from "./ws.client";
import { MessageCreationEvent } from "./event-service/message-creation-ws.service";
import { EventBus } from "./wsEventBus";
import { messageCreationService } from "@workspace/server/message/message-composition";
import { getChatParticipantService } from "@workspace/server/chat/chat-composition";
import { PresenceEventService } from "./event-service/presence-service-ws.service";
import { TypingIndicator } from "./event-service/typing-service-ws.service";
import { NotifyFriendRequest } from "./event-service/notify-friend-request";

export const ws = new WSClient().instance;
export const mse = new MessageCreationEvent(
    getChatParticipantService,
    messageCreationService,
);
export const pse = new PresenceEventService(getChatParticipantService);
export const tse = new TypingIndicator(getChatParticipantService);
export const nfe = new NotifyFriendRequest(ws);

export const eventBus = new EventBus();

export default ws;
