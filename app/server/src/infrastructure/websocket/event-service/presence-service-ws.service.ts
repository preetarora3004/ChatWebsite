import type { ParticipantCache } from "@workspace/contracts";
import { ApiError, ErrorCode } from "@workspace/http";
import type { GetChatParticipantServicePort } from "@workspace/server/chat/application/interface/inbound/get-chat-participant.service.port";

export class PresenceEventService {
    constructor(
        private readonly getChatParticipant: GetChatParticipantServicePort,
    ) { }

    async getChatParticipants(data: { chatId: string, senderId: string }) {
        const chatParticipants = await this.getChatParticipant.getChatParticipants(
            data.chatId,
        );

        if (!chatParticipants || chatParticipants.participants.length <= 0) {
            console.log(chatParticipants);
            throw new ApiError(
                "Invalid chat",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );
        }

        return {
            participants:
                chatParticipants.participants as ParticipantCache["participants"],
        };
    }
}
