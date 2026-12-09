import { RequestStatus, type PrismaClient } from "@workspace/db/client";

export class RejectRequestRepository {
    constructor(private readonly client: PrismaClient) { }

    async rejectRequest(requestId: string) {
        const request = await this.client.friendRequest.update({
            where: {
                id: requestId,
            },
            data: {
                status: RequestStatus.REJECTED,
            },
        });

        return true;
    }
}
