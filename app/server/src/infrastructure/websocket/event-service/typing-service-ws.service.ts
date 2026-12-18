import type { ParticipantCache } from "@workspace/contracts";
import { ApiError, ErrorCode } from "@workspace/http";
import type { GetChatParticipantServicePort } from "@workspace/server/chat/application/interface/inbound/get-chat-participant.service.port";

export class TypingIndicator {
    constructor(
        private readonly getChatParticipant: GetChatParticipantServicePort,
    ) { }

    public async getChatMembers(data: { chatId: string; userId: string }) {
        const participants =
            await this.getChatParticipant.getChatParticipants(data.chatId);

        console.log(participants?.participants.length);
        console.log(participants?.checkMemberShip(data.userId))
        console.log(data.chatId)

        if (!participants || participants.participants.length <= 0 || !participants.checkMemberShip(data.userId)) {
            throw new ApiError(
                "Invalid chat",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );
        }

        return {
            participants:
                participants.participants as ParticipantCache["participants"],
        };
    }
}
