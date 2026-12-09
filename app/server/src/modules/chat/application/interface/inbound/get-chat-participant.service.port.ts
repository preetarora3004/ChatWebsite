import type { ChatParticipant } from "@workspace/server/chat/domain/entities/chatParticipant";

export interface GetChatParticipantServicePort {
    getChatParticipants(chatId: string): Promise<ChatParticipant | null>;
}
