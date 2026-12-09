import { ApiError, ErrorCode } from "@workspace/http";
import { CreateChatRepository } from "../../infrastructure/prisma-repository/create-chat-repository";

export class CreateChatService {
    constructor(private readonly createChatRepository: CreateChatRepository) { }

    public async createChat(participantId: string, userId: string) {
        const chat = await this.createChatRepository.createChat(
            userId,
            participantId,
        );

        if (!chat) {
            throw new ApiError(
                "Unable to create chat members",
                ErrorCode.INTERNAL_SERVER_ERROR.code,
                ErrorCode.INTERNAL_SERVER_ERROR.statusCode,
            );
        }

        return chat;
    }
}
