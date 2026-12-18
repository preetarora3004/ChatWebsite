import type { GetChatParticipantServicePort } from "../interface/inbound/get-chat-participant.service.port";
import type { GetChatParticipantRepositoryPort } from "../interface/outbound/get-chat-participant.repository.port";
import { RedisClient } from "../../../../infrastructure/redis/intialise";
import { ChatParticipant } from "../../domain/entities/chatParticipant";

export class GetChatParticipantService implements GetChatParticipantServicePort {
    constructor(
        private readonly getChatParticipantRepository: GetChatParticipantRepositoryPort,
    ) { }

    public async getChatParticipants(chatId: string) {
        const client = RedisClient.getInstance();

        let result = await client.get(JSON.stringify(chatId));

        const participants = result && result.length > 0
            ? new ChatParticipant(JSON.parse(result))
            : await this.getChatParticipantRepository.getChatParticipant(chatId);

        return participants ? participants : null;
    }
}
