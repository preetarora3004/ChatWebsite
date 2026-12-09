import { RejectRequestRepository } from "../../infrastructure/repository/prisma-repository/reject-friend-request.repository";

export class RejectFriendRequestService {
    constructor(
        private readonly rejectFriendRequestRepository: RejectRequestRepository,
    ) { }

    async rejectRequest(requestId: string) {
        const isAccepted =
            await this.rejectFriendRequestRepository.rejectRequest(requestId);

        return isAccepted;
    }
}
