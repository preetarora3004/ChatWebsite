import { eventBus, mse, nfe, pse, tse, ws } from "../ws-composition";
import type { MessageServer } from "@workspace/contracts";
import { handleMessage } from "@workspace/server/websocket/websocket.service";

eventBus.subscribe("message-service", mse.messageEvent.bind(mse));
eventBus.subscribe("presence-service", pse.getChatParticipants.bind(pse));
eventBus.subscribe("typing-service", tse.getChatMembers.bind(tse));
eventBus.subscribe("typing-off-service", tse.getChatMembers.bind(tse));
eventBus.subscribe("friend-request", nfe.notifyFriendRequest.bind(nfe));

ws.on("open", () => {
    console.log("Connected");
});

ws.on("message", (buffer: string) => {
    const message = JSON.parse(buffer);

    if (message satisfies MessageServer) {
        handleMessage(message, ws);
    }
});
