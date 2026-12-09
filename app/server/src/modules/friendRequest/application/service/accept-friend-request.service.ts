import type { CreateChatService } from "@workspace/server/chat/application/service/create-chat.service";
import type { AcceptRequestRepository } from "../../infrastructure/repository/prisma-repository/accept-friend-request.repository";

export class AcceptFriendRequestService {
    constructor(
        private readonly acceptFriendRequestRepository: AcceptRequestRepository,
        private readonly createChatService: CreateChatService,
    ) { }

    async acceptRequest(requestId: string) {
        const request =
            await this.acceptFriendRequestRepository.acceptRequest(requestId);

        await this.createChatService.createChat(
            request.senderId,
            request.recieverId,
        );

        return true;
    }
}
